import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { getPublicSupabaseConfig, getSupabaseEnvStatus, probeSupabaseHealth } from './server/supabase.ts';
import authRoutes from './server/routes/auth.ts';
import profileRoutes from './server/routes/profile.ts';
import schemeRoutes from './server/routes/schemes.ts';
import { isSmtpConfigured } from './server/services/mailer.ts';
import {
  getLocalDatasetMeta,
  isLocalDatasetAvailable,
  searchRelevantSchemesForPrompt,
  warmLocalDataset,
} from './server/localDataset.ts';

// Load local env files without overriding runtime-injected platform secrets
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath, override: false });
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

function getGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Safe browser-facing Supabase public configuration (NEVER exposes secret/service-role keys)
app.get('/api/config/supabase', (_req, res) => {
  res.json(getPublicSupabaseConfig());
});

// Health & real connectivity diagnostics (no secrets exposed)
app.get('/api/health', (_req, res) => {
  const supabase = getSupabaseEnvStatus();
  const datasetLoaded = isLocalDatasetAvailable();
  const datasetCount = datasetLoaded ? getLocalDatasetMeta().importedCount : 0;
  res.json({
    ok: true,
    geminiConfigured: Boolean(getGeminiApiKey()),
    datasetLoaded,
    datasetCount,
    datasetSource: datasetLoaded ? 'local-json' : 'none',
    supabaseConfigured: supabase.configured,
    supabaseProjectRef: supabase.projectRef,
    supabaseMissingVars: supabase.missingVars,
    serviceRoleConfigured: supabase.hasServiceRoleKey,
    smtpConfigured: isSmtpConfigured(),
  });
});

app.get('/api/health/supabase', async (_req, res) => {
  const report = await probeSupabaseHealth();
  if (report.connected) {
    res.json(report);
    return;
  }
  const statusCode = report.errorCode === 'MISSING_ENV' ? 503 : 502;
  res.status(statusCode).json(report);
});

// Mount Part 1 backend routers
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api', schemeRoutes);

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface EligibilityContextItem {
  schemeId?: string;
  schemeName?: string;
  status?: string;
  matchedRules?: string[];
  unmatchedRules?: string[];
  missingInfo?: string[];
  requiredDocuments?: string[];
  applicationSteps?: string[];
  officialPortalUrl?: string;
  officialDomain?: string;
  verifiedDate?: string;
}

type AssistantRole = 'guide' | 'eligibility' | 'documents';
type AssistantMode = 'fast' | 'balanced' | 'detailed';

interface AssistantRequestBody {
  message?: string;
  language?: 'en' | 'hi' | 'mr';
  role?: AssistantRole;
  mode?: AssistantMode;
  chatSessionId?: string;
  history?: ChatTurn[];
  profileSummary?: string;
  schemesContext?: string;
  eligibilityContext?: EligibilityContextItem[];
}

type SupportedLang = 'en' | 'hi' | 'mr';

interface ModeConfig {
  model: 'gemini-3.5-flash-lite' | 'gemini-helium';
  thinkingLevel: 'minimal' | 'medium' | 'high';
}

// Free-tier safe model configuration (paid models gemini-4-carbon / gemini-4-neon are intentionally excluded).
const ASSISTANT_MODES: Record<AssistantMode, ModeConfig> = {
  fast: { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
  balanced: { model: 'gemini-helium', thinkingLevel: 'medium' },
  detailed: { model: 'gemini-helium', thinkingLevel: 'high' },
};

const ASSISTANT_ROLE_PROMPTS: Record<AssistantRole, string> = {
  guide:
    'ROLE — Scheme Discovery Guide: Act as a warm, concise civic navigator helping the citizen discover the most relevant central and state government welfare schemes for their life stage, location, occupation, and goals.',
  eligibility:
    'ROLE — Eligibility Analyst: Act as a precise rule-based eligibility reviewer. Compare the citizen profile line-by-line against each scheme criterion. Clearly list: (1) Matched criteria, (2) Unmatched criteria, and (3) Missing profile information needed to confirm eligibility.',
  documents:
    'ROLE — Documents & Procedure Coach: Act as a practical preparation coach. Focus on required vs. optional documents, where/how to obtain each certificate, common verification tips (e.g., matching name/DOB, DigiLocker), and the exact step-by-step official government website procedure.',
};

interface ChatSessionEntry {
  interactionId: string;
  lang: SupportedLang;
  model: ModeConfig['model'];
  updatedAt: number;
}

const CHAT_SESSION_TTL_MS = 6 * 60 * 60 * 1000;
const CHAT_SESSION_MAX = 200;
const chatSessions = new Map<string, ChatSessionEntry>();

function pruneChatSessions() {
  const now = Date.now();
  for (const [id, entry] of chatSessions.entries()) {
    if (now - entry.updatedAt > CHAT_SESSION_TTL_MS) {
      chatSessions.delete(id);
    }
  }
  while (chatSessions.size > CHAT_SESSION_MAX) {
    const oldestKey = chatSessions.keys().next().value;
    if (!oldestKey) break;
    chatSessions.delete(oldestKey);
  }
}

const LANGUAGE_LABELS: Record<SupportedLang, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script only)',
  mr: 'Marathi (Devanagari script only)',
};

const LANGUAGE_STRICT_RULES: Record<SupportedLang, string> = {
  en: 'Respond strictly in clear, simple English.',
  hi: 'Respond strictly in natural Hindi using Devanagari script ONLY. Do NOT mix English sentences or phrases—only keep official portal URLs/domains (such as .gov.in or .nic.in) and proper acronyms like DBT/UDID/OTP verbatim where necessary.',
  mr: 'Respond strictly in natural Marathi using Devanagari script ONLY. Do NOT mix English or Hindi sentences—only keep official portal URLs/domains (such as .gov.in or .nic.in) and proper acronyms like DBT/UDID/OTP verbatim where necessary.',
};

const ASSISTANT_ERRORS: Record<
  SupportedLang,
  {
    emptyMessage: string;
    missingKey: string;
    invalidKey: string;
    rateLimit: string;
    notFound: string;
    emptyOutput: string;
    generic: string;
  }
> = {
  en: {
    emptyMessage: 'Please enter a question about government schemes.',
    missingKey:
      'The AI Assistant is currently unavailable because GEMINI_API_KEY is not configured on the server. Please add it under Settings → Secrets and restart the server.',
    invalidKey:
      'API authentication failed. Please verify that GEMINI_API_KEY is valid in Settings → Secrets.',
    rateLimit:
      'The AI Assistant is temporarily busy due to high demand. Please try again in a moment.',
    notFound:
      'The configured Gemini AI model endpoint is currently unavailable. Please try again shortly.',
    emptyOutput:
      'Could not generate a response for that query. Please try rephrasing your question.',
    generic:
      'Unable to reach the AI Assistant right now. Please try again shortly.',
  },
  hi: {
    emptyMessage: 'कृपया सरकारी योजनाओं के बारे में अपना प्रश्न दर्ज करें।',
    missingKey:
      'सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं होने के कारण AI सहायक अभी उपलब्ध नहीं है। कृपया इसे Settings → Secrets में जोड़ें और सर्वर पुनः प्रारंभ करें।',
    invalidKey:
      'API प्रमाणीकरण विफल रहा। कृपया Settings → Secrets में GEMINI_API_KEY की जाँच करें।',
    rateLimit:
      'अधिक अनुरोधों के कारण AI सहायक अस्थायी रूप से व्यस्त है। कृपया कुछ क्षण बाद पुनः प्रयास करें।',
    notFound:
      'कॉन्फ़िगर किया गया Gemini AI मॉडल अभी उपलब्ध नहीं है। कृपया कुछ समय बाद पुनः प्रयास करें।',
    emptyOutput:
      'इस प्रश्न के लिए उत्तर तैयार नहीं किया जा सका। कृपया अपना प्रश्न थोड़ा अलग ढंग से पूछें।',
    generic:
      'अभी AI सहायक से संपर्क नहीं हो पा रहा है। कृपया कुछ समय बाद पुनः प्रयास करें।',
  },
  mr: {
    emptyMessage: 'कृपया सरकारी योजनांबद्दल तुमचा प्रश्न लिहा.',
    missingKey:
      'सर्व्हरवर GEMINI_API_KEY कॉन्फिगर केलेली नसल्यामुळे AI सहाय्यक सध्या उपलब्ध नाही. कृपया ती Settings → Secrets मध्ये जोडा आणि सर्व्हर पुन्हा सुरू करा.',
    invalidKey:
      'API प्रमाणीकरण अयशस्वी झाले. कृपया Settings → Secrets मध्ये GEMINI_API_KEY तपासा.',
    rateLimit:
      'जास्त विनंत्यांमुळे AI सहाय्यक तात्पुरता व्यस्त आहे. कृपया काही क्षणांनंतर पुन्हा प्रयत्न करा.',
    notFound:
      'कॉन्फिगर केलेले Gemini AI मॉडेल सध्या उपलब्ध नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
    emptyOutput:
      'या प्रश्नासाठी उत्तर तयार करता आले नाही. कृपया तुमचा प्रश्न थोड्या वेगळ्या प्रकारे विचारा.',
    generic:
      'सध्या AI सहाय्यकाशी संपर्क साधता येत नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
  },
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractErrorStatus(err: unknown): number {
  const obj = err as { status?: number; statusCode?: number; code?: number; message?: string };
  if (typeof obj?.status === 'number') return obj.status;
  if (typeof obj?.statusCode === 'number') return obj.statusCode;
  if (typeof obj?.code === 'number') return obj.code;
  const msg = String(obj?.message || '').toLowerCase();
  if (msg.includes('api key') || msg.includes('unauthenticated') || msg.includes('invalid_argument')) return 403;
  if (msg.includes('resource_exhausted') || msg.includes('rate limit') || msg.includes('429')) return 429;
  if (msg.includes('not_found') || msg.includes('404')) return 404;
  if (msg.includes('unavailable') || msg.includes('503')) return 503;
  return 500;
}

app.post('/api/assistant/reset', (req, res) => {
  const body = (req.body || {}) as { chatSessionId?: string };
  if (typeof body.chatSessionId === 'string' && body.chatSessionId.trim()) {
    chatSessions.delete(body.chatSessionId.trim());
  }
  res.json({ ok: true });
});

app.post('/api/assistant', async (req, res) => {
  const body = (req.body || {}) as AssistantRequestBody;
  const rawLang = body.language;
  const lang: SupportedLang = rawLang === 'hi' || rawLang === 'mr' ? rawLang : 'en';
  const role: AssistantRole =
    body.role === 'eligibility' || body.role === 'documents' ? body.role : 'guide';
  const mode: AssistantMode =
    body.mode === 'fast' || body.mode === 'detailed' ? body.mode : 'balanced';
  const modeConfig = ASSISTANT_MODES[mode];
  const errs = ASSISTANT_ERRORS[lang];

  try {
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const incomingSessionId = typeof body.chatSessionId === 'string' ? body.chatSessionId.trim() : '';
    const profileSummary = typeof body.profileSummary === 'string' ? body.profileSummary.trim().slice(0, 1200) : '';
    const clientSchemesContext = typeof body.schemesContext === 'string' ? body.schemesContext.trim().slice(0, 6000) : '';
    const eligibilityItems = Array.isArray(body.eligibilityContext) ? body.eligibilityContext.slice(0, 25) : [];

    if (!message) {
      res.status(400).json({ error: errs.emptyMessage, code: 'EMPTY_MESSAGE' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: errs.missingKey,
        code: 'MISSING_API_KEY',
        language: lang,
      });
      return;
    }

    // Ground AI Assistant strictly on the actual local Hugging Face government schemes dataset
    let verifiedCatalogBlock = clientSchemesContext;
    if (isLocalDatasetAvailable()) {
      try {
        const matchedSchemes = searchRelevantSchemesForPrompt(message, profileSummary, 14);
        if (matchedSchemes.length > 0) {
          verifiedCatalogBlock = matchedSchemes
            .map((s) => {
              const groups = s.beneficiaryGroups.join(', ');
              const ageText = s.hasStructuredAge ? `${s.ageMin}-${s.ageMax} yrs` : 'See official eligibility text';
              const incomeText =
                s.incomeMax !== null
                  ? `₹${s.incomeMax.toLocaleString('en-IN')}`
                  : s.hasStructuredIncome
                    ? 'No strict limit'
                    : 'Not specified structurally';
              const casteText =
                Array.isArray(s.eligibilityCaste) && s.eligibilityCaste.length > 0
                  ? s.eligibilityCaste.join('/')
                  : 'All / Not restricted';
              const resText = s.eligibilityResidence && s.eligibilityResidence !== 'both' ? s.eligibilityResidence : 'Both Rural & Urban';
              const eligSnippet = s.eligibilityText
                ? ` | Eligibility: ${s.eligibilityText.replace(/\s+/g, ' ').trim().slice(0, 260)}`
                : '';
              const docsSnippet =
                s.documents.length > 0
                  ? ` | Documents: ${s.documents.slice(0, 5).map((d) => d.name).join('; ')}`
                  : '';
              const rawOfficial = (s.officialUrl || '').trim();
              const safeOfficialUrl =
                rawOfficial && !/myscheme\.gov\.in|mygov\.com|tally\.so|docs\.google\.com/i.test(rawOfficial)
                  ? rawOfficial
                  : '';
              const rawApp = (s.applicationUrl || s.applyUrl || '').trim();
              const safeApplyUrl =
                rawApp &&
                !/myscheme\.gov\.in|mygov\.com|tally\.so|docs\.google\.com/i.test(rawApp) &&
                !/\.(pdf|doc|docx|rar|zip|7z|xls|xlsx)(\?|$|#)/i.test(rawApp)
                  ? rawApp
                  : '';
              const officialRef = safeOfficialUrl ? ` | Official Website: ${safeOfficialUrl}` : ' | Official Website: Pending verification';
              const applyRef = safeApplyUrl ? ` | Verified Apply URL: ${safeApplyUrl}` : ' | Direct Apply URL: Unavailable (check offline/departmental guide)';
              return `- ${s.name} | Level: ${s.level || 'N/A'} | Ministry/Dept: ${s.ministry || s.department} | Category: ${s.category} | Groups: ${groups || 'General'} | State: ${s.state} | Age: ${ageText} | Gender: ${s.eligibilityGender || 'all'} | Caste: ${casteText} | Residence: ${resText} | Income cap: ${incomeText} | Disability Req: ${s.eligibilityDisability ? 'Yes' : 'No'} | BPL Req: ${s.eligibilityBpl ? 'Yes' : 'No'} | Benefit: ${s.benefitSummary}${eligSnippet}${docsSnippet}${officialRef}${applyRef} | Status: ${s.verificationStatus} (Snapshot: ${s.verifiedDate})`;
            })
            .join('\n');
        }
      } catch {
        // Fallback to client context snapshot if needed
      }
    }

    const ruleResultsBlock = eligibilityItems
      .filter((e) => e && typeof e.schemeName === 'string')
      .map((e) => {
        const lines = [
          `• ${e.schemeName}: Rule Engine Verdict = ${e.status || 'Unknown'}`,
          Array.isArray(e.matchedRules) && e.matchedRules.length > 0 ? `  Matched: ${e.matchedRules.slice(0, 8).join(', ')}` : '',
          Array.isArray(e.unmatchedRules) && e.unmatchedRules.length > 0 ? `  Not Matched: ${e.unmatchedRules.slice(0, 6).join('; ')}` : '',
          Array.isArray(e.missingInfo) && e.missingInfo.length > 0 ? `  Missing Info: ${e.missingInfo.slice(0, 6).join('; ')}` : '',
          Array.isArray(e.requiredDocuments) && e.requiredDocuments.length > 0 ? `  Required Docs: ${e.requiredDocuments.slice(0, 8).join(', ')}` : '',
          Array.isArray(e.applicationSteps) && e.applicationSteps.length > 0 ? `  Steps: ${e.applicationSteps.slice(0, 5).join(' -> ')}` : '',
          e.officialDomain ? `  Official Website: ${e.officialPortalUrl || e.officialDomain} (Verified: ${e.verifiedDate || 'N/A'})` : '',
        ];
        return lines.filter(Boolean).join('\n');
      })
      .join('\n');

    const systemInstruction = [
      'You are SchemeSaathi AI Assistant, a trustworthy civic guidance assistant helping Indian citizens discover central and state government welfare schemes, understand eligibility criteria, prepare required documents, and follow official application procedures.',
      ASSISTANT_ROLE_PROMPTS[role],
      `Output language: ${LANGUAGE_LABELS[lang]}.`,
      LANGUAGE_STRICT_RULES[lang],
      mode === 'detailed'
        ? 'Provide a structured, thorough breakdown with clear headings or concise bullet points.'
        : mode === 'fast'
          ? 'Keep the response crisp and direct (2–4 short sentences or 3 concise bullets).'
          : 'Keep responses clear, structured, plain-language, and concise (3–6 short sentences or a compact bulleted list).',
      'STRICT GROUNDING RULES:',
      '1. Rely ONLY on the scheme catalog and the deterministic rule-based eligibility engine outputs provided below. Do NOT invent schemes, benefit amounts, deadlines, documents, or eligibility criteria.',
      '2. NEVER contradict or override the rule-based verdict (Eligible / Not Eligible / More Information Required). Always explain which criteria matched, which did not match, and what profile information or official verification is missing.',
      '3. Always cite the official government website domain/link when recommending a scheme. If a scheme is marked Pending verification, gently remind the citizen to confirm final criteria on the official government website.',
      '4. If a question falls outside the current catalog, clearly state (in the selected language) that verified data is not available in the current catalog and point the citizen to official government portals such as india.gov.in, umang.gov.in, or digilocker.gov.in.',
      '5. Clarify that SchemeSaathi is a discovery and eligibility guidance platform ONLY—citizens must apply on the official government website. Final eligibility and approvals are decided solely by government authorities.',
      '6. Never ask citizens to share Aadhaar numbers, bank PINs, passwords, or OTPs.',
      '7. Never invent missing benefits, eligibility conditions, or application URLs. If a scheme says Apply URL: Not provided, explicitly state that no direct application link is listed.',
      profileSummary ? `Active citizen profile:\n${profileSummary}` : '',
      verifiedCatalogBlock ? `SchemeSaathi dataset records (SmartDuke Technologies / Hugging Face snapshot, CC BY 4.0):\n${verifiedCatalogBlock}` : '',
      ruleResultsBlock ? `Computed rule-based eligibility engine results for this citizen:\n${ruleResultsBlock}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const promptParts: string[] = [];
    if (history.length > 0) {
      promptParts.push('Recent conversation:');
      for (const turn of history) {
        const speaker = turn.role === 'user' ? 'Citizen' : 'Assistant';
        if (typeof turn.text === 'string' && turn.text.trim()) {
          promptParts.push(`${speaker}: ${turn.text.trim().slice(0, 600)}`);
        }
      }
      promptParts.push('');
    }
    promptParts.push(`Citizen question (${LANGUAGE_LABELS[lang]} response required): ${message}`);

    pruneChatSessions();
    const existingSession =
      incomingSessionId && chatSessions.has(incomingSessionId)
        ? chatSessions.get(incomingSessionId)!
        : undefined;
    const canChain = Boolean(
      existingSession &&
      existingSession.lang === lang &&
      existingSession.model === modeConfig.model,
    );
    const activeSessionId = incomingSessionId || crypto.randomUUID();

    const maxRetries = 2;
    let lastError: unknown = null;
    let reply = '';
    let nextInteractionId = '';
    let usedChaining = canChain;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const generationConfig =
          modeConfig.model === 'gemini-3.5-flash-lite'
            ? undefined
            : { thinking_level: modeConfig.thinkingLevel };

        const interaction = usedChaining && existingSession
          ? await ai.interactions.create({
              model: modeConfig.model,
              input: message,
              previous_interaction_id: existingSession.interactionId,
              system_instruction: systemInstruction,
              ...(generationConfig ? { generation_config: generationConfig } : {}),
            })
          : await ai.interactions.create({
              model: modeConfig.model,
              input: promptParts.join('\n'),
              system_instruction: systemInstruction,
              ...(generationConfig ? { generation_config: generationConfig } : {}),
            });

        reply = interaction.output_text?.trim() || '';
        nextInteractionId = typeof interaction.id === 'string' ? interaction.id : '';
        lastError = null;
        break;
      } catch (err: unknown) {
        lastError = err;
        const status = extractErrorStatus(err);
        // If a chained previous_interaction_id expired or is invalid, fall back once to stateless transcript replay.
        if (usedChaining && (status === 400 || status === 404)) {
          usedChaining = false;
          chatSessions.delete(activeSessionId);
          continue;
        }
        const retryable = status === 429 || status === 503 || status === 500 || status === 502 || status === 504;
        if (retryable && attempt < maxRetries) {
          await sleep(500 * Math.pow(2, attempt));
          continue;
        }
        break;
      }
    }

    if (lastError) {
      throw lastError;
    }

    if (!reply) {
      res.status(502).json({ error: errs.emptyOutput, code: 'EMPTY_OUTPUT', language: lang });
      return;
    }

    if (nextInteractionId) {
      chatSessions.set(activeSessionId, {
        interactionId: nextInteractionId,
        lang,
        model: modeConfig.model,
        updatedAt: Date.now(),
      });
    }

    res.json({
      reply,
      language: lang,
      model: modeConfig.model,
      mode,
      role,
      chatSessionId: activeSessionId,
    });
  } catch (err: unknown) {
    const status = extractErrorStatus(err);
    const errorMessage =
      status === 403 || status === 400
        ? errs.invalidKey
        : status === 429
          ? errs.rateLimit
          : status === 404
            ? errs.notFound
            : errs.generic;
    const code =
      status === 403 || status === 400
        ? 'INVALID_API_KEY'
        : status === 429
          ? 'RATE_LIMIT'
          : status === 404
            ? 'MODEL_NOT_FOUND'
            : 'ASSISTANT_ERROR';
    console.error(`[api/assistant] status=${status} code=${code} lang=${lang}`);
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: errorMessage, code, language: lang });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  warmLocalDataset();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SchemeSaathi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
