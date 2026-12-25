import { Router } from 'express';
import { createUserClient, formatRelativeTimestamp } from '../supabase.ts';
import { requireAuth } from '../middleware/auth.ts';
import { mapProfileRowToClient, sanitizeProfileUpdate } from '../mappers.ts';

const router = Router();

// All routes require a valid Supabase Bearer token
router.use(requireAuth);

// Load authenticated citizen's profile + saved schemes + doc readiness + history + activity logs
router.get('/', async (req, res) => {
  try {
    const userId = req.authUser!.id;
    const db = createUserClient(req.accessToken!);

    const [profileRes, savedRes, docsRes, historyRes, activityRes] = await Promise.all([
      db.from('profiles').select('*').eq('id', userId).maybeSingle(),
      db.from('saved_schemes').select('scheme_id').eq('user_id', userId),
      db.from('document_progress').select('doc_id, ready').eq('user_id', userId),
      db
        .from('eligibility_history')
        .select('id, scheme_id, scheme_name, status, matched_count, total_rules, checked_at')
        .eq('user_id', userId)
        .order('checked_at', { ascending: false })
        .limit(10),
      db
        .from('activity_logs')
        .select('id, type, description, highlight, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    const docReadyMap: Record<string, boolean> = {};
    if (Array.isArray(docsRes.data)) {
      for (const row of docsRes.data) {
        docReadyMap[String(row.doc_id)] = Boolean(row.ready);
      }
    }

    const savedSchemeIds = Array.isArray(savedRes.data) ? savedRes.data.map((r) => String(r.scheme_id)) : [];

    const eligibilityHistory = Array.isArray(historyRes.data)
      ? historyRes.data.map((h) => ({
          id: String(h.id),
          schemeId: String(h.scheme_id),
          schemeName: String(h.scheme_name),
          status: String(h.status),
          matchedCount: Number(h.matched_count),
          totalRules: Number(h.total_rules),
          checkedAt: formatRelativeTimestamp(String(h.checked_at)),
        }))
      : [];

    const activities = Array.isArray(activityRes.data)
      ? activityRes.data.map((a) => ({
          id: String(a.id),
          type: String(a.type),
          description: String(a.description),
          highlight: String(a.highlight),
          timestamp: formatRelativeTimestamp(String(a.created_at)),
        }))
      : [];

    res.json({
      user: req.authUser,
      profile: profileRowOrDefault(profileRes.data as Record<string, unknown> | null, req.authUser!.name),
      savedSchemeIds,
      docReadyMap,
      eligibilityHistory,
      activities,
    });
  } catch {
    res.status(500).json({ error: 'Unable to load citizen workspace from Supabase.' });
  }
});

function profileRowOrDefault(row: Record<string, unknown> | null, fallbackName: string) {
  if (row) return mapProfileRowToClient(row);
  return {
    name: fallbackName,
    age: null,
    gender: 'Prefer not to say',
    state: 'Maharashtra',
    district: '',
    areaType: 'Urban',
    occupation: 'Student',
    annualIncome: null,
    incomeCategory: '',
    socialCategory: 'Prefer not to say',
    ewsHolder: false,
    hasDisability: false,
    disabilityPercentage: null,
    highestEducation: '',
    currentEducation: '',
    interestedCategories: [],
    interestedGroups: [],
    notes: '',
    savedOnDevice: false,
    hasCategoryCertificate: false,
    hasLandholdingRecord: false,
    hasBusinessPlan: false,
  };
}

// Update authenticated citizen's own profile (cannot modify role/id/email)
router.put('/', async (req, res) => {
  try {
    const userId = req.authUser!.id;
    const sanitized = sanitizeProfileUpdate((req.body || {}) as Record<string, unknown>);
    if (sanitized.error || !sanitized.payload) {
      res.status(400).json({ error: sanitized.error || 'Invalid profile data.' });
      return;
    }

    const db = createUserClient(req.accessToken!);
    const { data, error } = await db
      .from('profiles')
      .update(sanitized.payload)
      .eq('id', userId)
      .select('*')
      .single();

    if (error || !data) {
      res.status(400).json({ error: error?.message || 'Could not update profile.' });
      return;
    }

    await db.from('activity_logs').insert({
      user_id: userId,
      type: 'profile',
      description: 'Updated citizen profile for',
      highlight: `${String(data.name || req.authUser!.name)} (${String(data.state || 'India')})`,
    });

    res.json({
      profile: mapProfileRowToClient(data as Record<string, unknown>),
    });
  } catch {
    res.status(500).json({ error: 'Unable to save profile right now.' });
  }
});

// Toggle saved scheme for authenticated user
router.post('/saved-schemes/:schemeId', async (req, res) => {
  try {
    const userId = req.authUser!.id;
    const schemeId = String(req.params.schemeId || '').trim();
    if (!schemeId) {
      res.status(400).json({ error: 'Scheme ID required.' });
      return;
    }

    const db = createUserClient(req.accessToken!);
    const { data: existing } = await db
      .from('saved_schemes')
      .select('scheme_id')
      .eq('user_id', userId)
      .eq('scheme_id', schemeId)
      .maybeSingle();

    const { data: schemeRow } = await db.from('schemes').select('short_name').eq('id', schemeId).maybeSingle();
    const schemeLabel = String(schemeRow?.short_name || schemeId);

    if (existing) {
      const { error } = await db
        .from('saved_schemes')
        .delete()
        .eq('user_id', userId)
        .eq('scheme_id', schemeId);
      if (error) {
        res.status(400).json({ error: 'Could not remove saved scheme.' });
        return;
      }
      await db.from('activity_logs').insert({
        user_id: userId,
        type: 'save',
        description: 'Removed saved scheme:',
        highlight: schemeLabel,
      });
      res.json({ saved: false, schemeId });
      return;
    }

    const { error } = await db.from('saved_schemes').insert({ user_id: userId, scheme_id: schemeId });
    if (error) {
      res.status(400).json({ error: 'Could not save scheme.' });
      return;
    }

    await db.from('activity_logs').insert({
      user_id: userId,
      type: 'save',
      description: 'Saved',
      highlight: schemeLabel,
    });

    res.json({ saved: true, schemeId });
  } catch {
    res.status(500).json({ error: 'Unable to update saved schemes.' });
  }
});

// Upsert document readiness state
router.put('/documents/:docId', async (req, res) => {
  try {
    const userId = req.authUser!.id;
    const docId = String(req.params.docId || '').trim().slice(0, 80);
    const ready = Boolean(req.body?.ready);
    const docName = String(req.body?.docName || docId).trim().slice(0, 120);

    if (!docId) {
      res.status(400).json({ error: 'Document ID required.' });
      return;
    }

    const db = createUserClient(req.accessToken!);
    const { error } = await db
      .from('document_progress')
      .upsert({ user_id: userId, doc_id: docId, ready, updated_at: new Date().toISOString() });

    if (error) {
      res.status(400).json({ error: 'Could not update document checklist status.' });
      return;
    }

    await db.from('activity_logs').insert({
      user_id: userId,
      type: 'document',
      description: ready ? 'Marked ready in checklist:' : 'Marked pending in checklist:',
      highlight: docName,
    });

    res.json({ docId, ready });
  } catch {
    res.status(500).json({ error: 'Unable to update document checklist.' });
  }
});

// Record an eligibility check event
router.post('/eligibility-history', async (req, res) => {
  try {
    const userId = req.authUser!.id;
    const schemeId = String(req.body?.schemeId || '').trim();
    const schemeName = String(req.body?.schemeName || '').trim().slice(0, 200);
    const status = String(req.body?.status || '').trim();
    const matchedCount = Math.max(0, Math.round(Number(req.body?.matchedCount) || 0));
    const totalRules = Math.max(0, Math.round(Number(req.body?.totalRules) || 0));

    if (!schemeId || !schemeName || !['eligible', 'potential', 'not-eligible', 'info', 'not-met'].includes(status)) {
      res.status(400).json({ error: 'Invalid eligibility check record.' });
      return;
    }

    const db = createUserClient(req.accessToken!);
    const { data, error } = await db
      .from('eligibility_history')
      .insert({
        user_id: userId,
        scheme_id: schemeId,
        scheme_name: schemeName,
        status,
        matched_count: matchedCount,
        total_rules: totalRules,
      })
      .select('id, scheme_id, scheme_name, status, matched_count, total_rules, checked_at')
      .single();

    if (error || !data) {
      res.status(400).json({ error: 'Could not record eligibility check.' });
      return;
    }

    await db.from('activity_logs').insert({
      user_id: userId,
      type: 'eligibility',
      description: 'Checked eligibility for',
      highlight: schemeName,
    });

    res.status(201).json({
      item: {
        id: String(data.id),
        schemeId: String(data.scheme_id),
        schemeName: String(data.scheme_name),
        status: String(data.status),
        matchedCount: Number(data.matched_count),
        totalRules: Number(data.total_rules),
        checkedAt: 'Just now',
      },
    });
  } catch {
    res.status(500).json({ error: 'Unable to record eligibility history.' });
  }
});

export default router;
