import {
  CitizenProfile,
  EligibilityAssessment,
  EligibilityRuleResult,
  EligibilityStatus,
  Language,
  Scheme,
} from '../types';
import { getTranslations, translateValue } from '../i18n/translations';

interface EligStrings {
  years: string;
  yearsPlus: string;
  perYear: string;
  notProvided: string;
  notIndicated: string;
  confirmed: string;
  notConfirmed: string;
  noUpperCap: string;
  noIncomeCeiling: string;
  upTo: (amt: string) => string;
  allIndia: string;
  domicile: (state: string) => string;
  broadOccupations: string;
  ageLabel: string;
  ageMissingNote: string;
  ageMatchedNote: (name: string) => string;
  ageUnmatchedNote: (age: number, min: number, max: number) => string;
  stateLabel: string;
  stateMissingNote: string;
  stateAllIndiaNote: (state: string) => string;
  stateMatchedNote: (state: string) => string;
  stateUnmatchedNote: (state: string) => string;
  genderLabel: string;
  genderOnlyReq: (g: string) => string;
  genderMissingNote: (g: string) => string;
  genderMatchedNote: (g: string) => string;
  genderUnmatchedNote: (g: string) => string;
  disabilityLabel: string;
  disabilityPctVal: (pct: number) => string;
  disabilityMissingPctVal: string;
  disabilityReq: string;
  disabilityReq40: string;
  disabilityUnmatchedNone: string;
  disabilityMissingPctNote: string;
  disabilityMatchedNote: string;
  disabilityUnmatchedLow: string;
  eduLabel: string;
  eduMissingNote: string;
  eduMatchedNote: string;
  eduUnmatchedNote: string;
  occLabel: string;
  occMissingNote: string;
  occMatchedNote: (occ: string) => string;
  occUnmatchedNote: (occ: string, allowed: string) => string;
  incomeLabel: string;
  incomeNoCapNote: string;
  incomeMissingNote: (cap: string) => string;
  incomeMatchedNote: (cap: string) => string;
  incomeUnmatchedNote: (cap: string) => string;
  socialLabel: string;
  socialMissingNote: string;
  socialMatchedNote: string;
  socialUnmatchedNote: (cats: string) => string;
  ewsLabel: string;
  ewsReq: string;
  ewsMatchedNote: string;
  ewsMissingNote: string;
  extraFallbackNote: string;
  officialCriteriaLabel: string;
  officialCriteriaVal: string;
  officialCriteriaReq: string;
  officialCriteriaNote: string;
  unverifiedAgeNote: string;
  unverifiedIncomeNote: string;
  unverifiedStateNote: string;
  residenceLabel: string;
  residenceReq: (r: string) => string;
  residenceMatchedNote: (r: string) => string;
  residenceUnmatchedNote: (r: string) => string;
  ruralWord: string;
  urbanWord: string;
}

const ELIG_STRINGS: Record<Language, EligStrings> = {
  en: {
    years: 'years',
    yearsPlus: '+ years',
    perYear: '/ year',
    notProvided: 'Not provided',
    notIndicated: 'Not indicated',
    confirmed: 'Confirmed',
    notConfirmed: 'Not confirmed',
    noUpperCap: 'No upper cap',
    noIncomeCeiling: 'No strict income ceiling',
    upTo: (amt) => `Up to ${amt} / year`,
    allIndia: 'All India',
    domicile: (state) => `${state} Domicile`,
    broadOccupations: 'Broad / open to most occupations',
    ageLabel: 'Age Requirement',
    ageMissingNote: 'Add your age in the Citizen Profile to check age eligibility.',
    ageMatchedNote: (name) => `Your age is within the official range for ${name}.`,
    ageUnmatchedNote: (age, min, max) => `Reported age (${age}) is outside the ${min}–${max} year range.`,
    stateLabel: 'State / Domicile',
    stateMissingNote: 'Select your State or Union Territory in your profile.',
    stateAllIndiaNote: (state) => `${state} residents are covered under this central scheme.`,
    stateMatchedNote: (state) => `Your state (${state}) matches the scheme domicile rule.`,
    stateUnmatchedNote: (state) => `This scheme is restricted to residents of ${state}.`,
    genderLabel: 'Gender Requirement',
    genderOnlyReq: (g) => `${g} applicants only`,
    genderMissingNote: (g) => `This scheme applies specifically to ${g} beneficiaries. Update your profile gender to confirm.`,
    genderMatchedNote: (g) => `Matches the ${g} beneficiary requirement.`,
    genderUnmatchedNote: (g) => `Official guidelines restrict this scheme to ${g} applicants.`,
    disabilityLabel: 'Disability Requirement',
    disabilityPctVal: (pct) => `${pct}% disability`,
    disabilityMissingPctVal: 'PwD indicated (% not entered)',
    disabilityReq: 'Person with benchmark disability (40%+ / UDID)',
    disabilityReq40: '40% or higher benchmark disability',
    disabilityUnmatchedNone: 'This scheme is specifically for Persons with Disabilities holding a valid disability certificate / UDID.',
    disabilityMissingPctNote: 'Add your disability percentage in your profile to verify benchmark eligibility.',
    disabilityMatchedNote: 'Meets the benchmark disability threshold (subject to valid UDID / medical board certificate).',
    disabilityUnmatchedLow: 'Reported disability percentage is below the 40% benchmark requirement.',
    eduLabel: 'Education Requirement',
    eduMissingNote: 'Select your highest education qualification in your profile.',
    eduMatchedNote: 'Enrollment at post-matriculation level qualifies for review.',
    eduUnmatchedNote: 'Requires enrolment at post-matriculation level (Class 11 or above).',
    occLabel: 'Occupation Requirement',
    occMissingNote: 'Select your primary occupation in your profile.',
    occMatchedNote: (occ) => `Your occupation (${occ}) aligns with target beneficiaries.`,
    occUnmatchedNote: (occ, allowed) => `Primary occupation (${occ}) is outside the listed target group (${allowed}).`,
    incomeLabel: 'Income Requirement',
    incomeNoCapNote: 'No strict annual family income ceiling is specified for this scheme.',
    incomeMissingNote: (cap) => `Provide your annual family income to verify the ${cap} ceiling.`,
    incomeMatchedNote: (cap) => `Annual family income is within the ${cap} threshold.`,
    incomeUnmatchedNote: (cap) => `Reported family income exceeds the ${cap} official threshold.`,
    socialLabel: 'Social Category',
    socialMissingNote: 'Select your social category in your profile to confirm category eligibility.',
    socialMatchedNote: 'Your social category falls within the scheme target group.',
    socialUnmatchedNote: (cats) => `This scheme targets ${cats} categories.`,
    ewsLabel: 'EWS / BPL Certificate',
    ewsReq: 'Valid EWS or BPL status required',
    ewsMatchedNote: 'EWS/BPL certificate status confirmed in your profile.',
    ewsMissingNote: 'Confirm EWS or BPL eligibility status in your profile before applying.',
    extraFallbackNote: 'Confirm this supporting requirement directly on the official government website.',
    officialCriteriaLabel: 'Detailed Official Criteria',
    officialCriteriaVal: 'Manual confirmation needed',
    officialCriteriaReq: 'See published eligibility text & exclusions',
    officialCriteriaNote: 'Some scheme eligibility rules and exclusions are described in text rather than structured fields. Verify them directly on the official government website.',
    unverifiedAgeNote: 'Age eligibility limits are not encoded structurally for this scheme. Confirm directly on the official website.',
    unverifiedIncomeNote: 'Income limits are not encoded structurally for this scheme. Confirm directly on the official website.',
    unverifiedStateNote: 'State/domicile eligibility is not encoded structurally for this scheme. Confirm directly on the official website.',
    residenceLabel: 'Residence Type',
    residenceReq: (r) => `${r} residents only`,
    residenceMatchedNote: (r) => `Your residence type (${r}) matches this scheme requirement.`,
    residenceUnmatchedNote: (r) => `This scheme is restricted to ${r} residents.`,
    ruralWord: 'Rural',
    urbanWord: 'Urban',
  },
  hi: {
    years: 'वर्ष',
    yearsPlus: '+ वर्ष',
    perYear: '/ वर्ष',
    notProvided: 'उपलब्ध नहीं',
    notIndicated: 'दर्ज नहीं',
    confirmed: 'पुष्टि की गई',
    notConfirmed: 'पुष्टि नहीं',
    noUpperCap: 'कोई ऊपरी सीमा नहीं',
    noIncomeCeiling: 'कोई सख्त आय सीमा नहीं',
    upTo: (amt) => `${amt} / वर्ष तक`,
    allIndia: 'संपूर्ण भारत',
    domicile: (state) => `${state} निवासी`,
    broadOccupations: 'अधिकांश व्यवसायों के लिए खुला',
    ageLabel: 'आयु आवश्यकता',
    ageMissingNote: 'आयु पात्रता जाँचने के लिए नागरिक प्रोफ़ाइल में अपनी आयु दर्ज करें।',
    ageMatchedNote: (name) => `आपकी आयु ${name} की आधिकारिक आयु सीमा के भीतर है।`,
    ageUnmatchedNote: (age, min, max) => `दर्ज आयु (${age}) ${min}–${max} वर्ष की सीमा से बाहर है।`,
    stateLabel: 'राज्य / निवास स्थान',
    stateMissingNote: 'अपनी प्रोफ़ाइल में राज्य या केंद्र शासित प्रदेश चुनें।',
    stateAllIndiaNote: (state) => `${state} के निवासी इस केंद्रीय योजना के अंतर्गत कवर हैं।`,
    stateMatchedNote: (state) => `आपका राज्य (${state}) योजना के निवास नियम से मेल खाता है।`,
    stateUnmatchedNote: (state) => `यह योजना केवल ${state} के निवासियों के लिए है।`,
    genderLabel: 'लिंग आवश्यकता',
    genderOnlyReq: (g) => `केवल ${g} आवेदक`,
    genderMissingNote: (g) => `यह योजना विशेष रूप से ${g} लाभार्थियों के लिए है। पुष्टि के लिए प्रोफ़ाइल में लिंग अपडेट करें।`,
    genderMatchedNote: (g) => `${g} लाभार्थी आवश्यकता से मेल खाता है।`,
    genderUnmatchedNote: (g) => `आधिकारिक दिशानिर्देश इस योजना को ${g} आवेदकों तक सीमित रखते हैं।`,
    disabilityLabel: 'दिव्यांगता आवश्यकता',
    disabilityPctVal: (pct) => `${pct}% दिव्यांगता`,
    disabilityMissingPctVal: 'दिव्यांगता दर्ज (% नहीं भरा)',
    disabilityReq: 'मानक दिव्यांग व्यक्ति (40%+ / UDID)',
    disabilityReq40: '40% या अधिक मानक दिव्यांगता',
    disabilityUnmatchedNone: 'यह योजना केवल वैध दिव्यांगता प्रमाण-पत्र / UDID धारक दिव्यांग व्यक्तियों के लिए है।',
    disabilityMissingPctNote: 'मानक पात्रता की जाँच के लिए प्रोफ़ाइल में दिव्यांगता प्रतिशत जोड़ें।',
    disabilityMatchedNote: 'मानक दिव्यांगता सीमा पूरी करता है (वैध UDID / मेडिकल बोर्ड प्रमाण-पत्र के अधीन)।',
    disabilityUnmatchedLow: 'दर्ज दिव्यांगता प्रतिशत 40% की मानक आवश्यकता से कम है।',
    eduLabel: 'शिक्षा आवश्यकता',
    eduMissingNote: 'अपनी प्रोफ़ाइल में उच्चतम शैक्षणिक योग्यता चुनें।',
    eduMatchedNote: 'पोस्ट-मैट्रिक स्तर पर नामांकन समीक्षा के लिए पात्र है।',
    eduUnmatchedNote: 'पोस्ट-मैट्रिक स्तर (कक्षा 11 या ऊपर) पर नामांकन आवश्यक है।',
    occLabel: 'व्यवसाय आवश्यकता',
    occMissingNote: 'अपनी प्रोफ़ाइल में मुख्य व्यवसाय चुनें।',
    occMatchedNote: (occ) => `आपका व्यवसाय (${occ}) लक्षित लाभार्थियों के अनुरूप है।`,
    occUnmatchedNote: (occ, allowed) => `मुख्य व्यवसाय (${occ}) सूचीबद्ध लक्षित समूह (${allowed}) से बाहर है।`,
    incomeLabel: 'आय आवश्यकता',
    incomeNoCapNote: 'इस योजना के लिए कोई सख्त वार्षिक पारिवारिक आय सीमा निर्धारित नहीं है।',
    incomeMissingNote: (cap) => `${cap} सीमा की जाँच के लिए वार्षिक पारिवारिक आय दर्ज करें।`,
    incomeMatchedNote: (cap) => `वार्षिक पारिवारिक आय ${cap} की सीमा के भीतर है।`,
    incomeUnmatchedNote: (cap) => `दर्ज पारिवारिक आय ${cap} की आधिकारिक सीमा से अधिक है।`,
    socialLabel: 'सामाजिक श्रेणी',
    socialMissingNote: 'श्रेणी पात्रता की पुष्टि के लिए प्रोफ़ाइल में सामाजिक श्रेणी चुनें।',
    socialMatchedNote: 'आपकी सामाजिक श्रेणी योजना के लक्षित समूह में आती है।',
    socialUnmatchedNote: (cats) => `यह योजना ${cats} श्रेणियों के लिए है।`,
    ewsLabel: 'EWS / BPL प्रमाण-पत्र',
    ewsReq: 'वैध EWS या BPL स्थिति आवश्यक',
    ewsMatchedNote: 'आपकी प्रोफ़ाइल में EWS/BPL स्थिति की पुष्टि की गई है।',
    ewsMissingNote: 'आवेदन से पहले प्रोफ़ाइल में EWS या BPL पात्रता स्थिति की पुष्टि करें।',
    extraFallbackNote: 'कृपया इस सहायक आवश्यकता की पुष्टि सीधे आधिकारिक सरकारी वेबसाइट पर करें।',
    officialCriteriaLabel: 'विस्तृत आधिकारिक मानदंड',
    officialCriteriaVal: 'स्वयं पुष्टि आवश्यक',
    officialCriteriaReq: 'प्रकाशित पात्रता विवरण और अपवाद देखें',
    officialCriteriaNote: 'इस योजना के कुछ पात्रता नियम और अपवाद पाठ के रूप में दर्ज हैं। कृपया सीधे आधिकारिक सरकारी वेबसाइट पर पुष्टि करें।',
    unverifiedAgeNote: 'इस योजना की आयु सीमा संरचित रूप में दर्ज नहीं है। आधिकारिक वेबसाइट पर पुष्टि करें।',
    unverifiedIncomeNote: 'इस योजना की आय सीमा संरचित रूप में दर्ज नहीं है। आधिकारिक वेबसाइट पर पुष्टि करें।',
    unverifiedStateNote: 'इस योजना की राज्य/निवास पात्रता संरचित रूप में दर्ज नहीं है। आधिकारिक वेबसाइट पर पुष्टि करें।',
    residenceLabel: 'निवास का प्रकार',
    residenceReq: (r) => `केवल ${r} निवासी`,
    residenceMatchedNote: (r) => `आपका निवास प्रकार (${r}) इस योजना की शर्त से मेल खाता है।`,
    residenceUnmatchedNote: (r) => `यह योजना केवल ${r} निवासियों के लिए है।`,
    ruralWord: 'ग्रामीण',
    urbanWord: 'शहरी',
  },
  mr: {
    years: 'वर्षे',
    yearsPlus: '+ वर्षे',
    perYear: '/ वर्ष',
    notProvided: 'उपलब्ध नाही',
    notIndicated: 'नमूद नाही',
    confirmed: 'निश्चित केले',
    notConfirmed: 'निश्चित नाही',
    noUpperCap: 'कोणतीही कमाल मर्यादा नाही',
    noIncomeCeiling: 'कोणतीही कठोर उत्पन्न मर्यादा नाही',
    upTo: (amt) => `${amt} / वर्ष पर्यंत`,
    allIndia: 'संपूर्ण भारत',
    domicile: (state) => `${state} रहिवासी`,
    broadOccupations: 'बहुतांश व्यवसायांसाठी खुले',
    ageLabel: 'वयाची अट',
    ageMissingNote: 'वयाची पात्रता तपासण्यासाठी नागरिक प्रोफाइलमध्ये तुमचे वय जोडा.',
    ageMatchedNote: (name) => `तुमचे वय ${name} च्या अधिकृत वयोमर्यादेत आहे.`,
    ageUnmatchedNote: (age, min, max) => `नोंदवलेले वय (${age}) ${min}–${max} वर्षांच्या मर्यादेबाहेर आहे.`,
    stateLabel: 'राज्य / अधिवास',
    stateMissingNote: 'तुमच्या प्रोफाइलमध्ये राज्य किंवा केंद्रशासित प्रदेश निवडा.',
    stateAllIndiaNote: (state) => `${state} मधील रहिवासी या केंद्रीय योजनेअंतर्गत समाविष्ट आहेत.`,
    stateMatchedNote: (state) => `तुमचे राज्य (${state}) योजनेच्या अधिवास नियमाशी जुळते.`,
    stateUnmatchedNote: (state) => `ही योजना केवळ ${state} च्या रहिवाशांसाठी मर्यादित आहे.`,
    genderLabel: 'लिंग अट',
    genderOnlyReq: (g) => `फक्त ${g} अर्जदार`,
    genderMissingNote: (g) => `ही योजना विशेषतः ${g} लाभार्थ्यांसाठी आहे. पुष्टीसाठी प्रोफाइलमध्ये लिंग अद्ययावत करा.`,
    genderMatchedNote: (g) => `${g} लाभार्थी अटीशी जुळते.`,
    genderUnmatchedNote: (g) => `अधिकृत मार्गदर्शक तत्त्वांनुसार ही योजना ${g} अर्जदारांसाठी मर्यादित आहे.`,
    disabilityLabel: 'दिव्यांगत्व अट',
    disabilityPctVal: (pct) => `${pct}% दिव्यांगत्व`,
    disabilityMissingPctVal: 'दिव्यांगत्व नमूद (% भरलेले नाही)',
    disabilityReq: 'मानक दिव्यांग व्यक्ती (40%+ / UDID)',
    disabilityReq40: '40% किंवा अधिक मानक दिव्यांगत्व',
    disabilityUnmatchedNone: 'ही योजना केवळ वैध दिव्यांगत्व प्रमाणपत्र / UDID असलेल्या दिव्यांग व्यक्तींसाठी आहे.',
    disabilityMissingPctNote: 'मानक पात्रता तपासण्यासाठी प्रोफाइलमध्ये दिव्यांगत्वाची टक्केवारी जोडा.',
    disabilityMatchedNote: 'मानक दिव्यांगत्व मर्यादा पूर्ण करते (वैध UDID / वैद्यकीय मंडळ प्रमाणपत्राच्या अधीन).',
    disabilityUnmatchedLow: 'नोंदवलेली दिव्यांगत्व टक्केवारी 40% च्या मानक अटीपेक्षा कमी आहे.',
    eduLabel: 'शिक्षण अट',
    eduMissingNote: 'तुमच्या प्रोफाइलमध्ये सर्वोच्च शैक्षणिक पात्रता निवडा.',
    eduMatchedNote: 'पोस्ट-मॅट्रिक स्तरावरील प्रवेश पुनरावलोकनासाठी पात्र आहे.',
    eduUnmatchedNote: 'पोस्ट-मॅट्रिक स्तरावर (इयत्ता 11 वी किंवा त्यापुढे) प्रवेश आवश्यक आहे.',
    occLabel: 'व्यवसाय अट',
    occMissingNote: 'तुमच्या प्रोफाइलमध्ये तुमचा मुख्य व्यवसाय निवडा.',
    occMatchedNote: (occ) => `तुमचा व्यवसाय (${occ}) लक्ष्यित लाभार्थ्यांशी जुळतो.`,
    occUnmatchedNote: (occ, allowed) => `मुख्य व्यवसाय (${occ}) सूचीबद्ध लक्ष्यित गटाच्या (${allowed}) बाहेर आहे.`,
    incomeLabel: 'उत्पन्न अट',
    incomeNoCapNote: 'या योजनेसाठी कोणतीही कठोर वार्षिक कौटुंबिक उत्पन्न मर्यादा नमूद नाही.',
    incomeMissingNote: (cap) => `${cap} मर्यादा तपासण्यासाठी वार्षिक कौटुंबिक उत्पन्न नमूद करा.`,
    incomeMatchedNote: (cap) => `वार्षिक कौटुंबिक उत्पन्न ${cap} च्या मर्यादेत आहे.`,
    incomeUnmatchedNote: (cap) => `नोंदवलेले कौटुंबिक उत्पन्न ${cap} च्या अधिकृत मर्यादेपेक्षा जास्त आहे.`,
    socialLabel: 'सामाजिक प्रवर्ग',
    socialMissingNote: 'प्रवर्ग पात्रता निश्चित करण्यासाठी प्रोफाइलमध्ये सामाजिक प्रवर्ग निवडा.',
    socialMatchedNote: 'तुमचा सामाजिक प्रवर्ग योजनेच्या लक्ष्यित गटात येतो.',
    socialUnmatchedNote: (cats) => `ही योजना ${cats} प्रवर्गांसाठी आहे.`,
    ewsLabel: 'EWS / BPL प्रमाणपत्र',
    ewsReq: 'वैध EWS किंवा BPL स्थिती आवश्यक',
    ewsMatchedNote: 'तुमच्या प्रोफाइलमध्ये EWS/BPL स्थिती निश्चित केली आहे.',
    ewsMissingNote: 'अर्ज करण्यापूर्वी प्रोफाइलमध्ये EWS किंवा BPL पात्रता स्थिती निश्चित करा.',
    extraFallbackNote: 'कृपया या सहाय्यक अटीची पुष्टी थेट अधिकृत सरकारी वेबसाइटवर करा.',
    officialCriteriaLabel: 'सविस्तर अधिकृत निकष',
    officialCriteriaVal: 'स्वतः खात्री आवश्यक',
    officialCriteriaReq: 'प्रकाशित पात्रता मजकूर आणि अपवाद पहा',
    officialCriteriaNote: 'या योजनेचे काही पात्रता नियम व अपवाद मजकुराच्या स्वरूपात आहेत. कृपया थेट अधिकृत सरकारी वेबसाइटवर त्याची खात्री करा.',
    unverifiedAgeNote: 'या योजनेची वयोमर्यादा संरचित स्वरूपात उपलब्ध नाही. अधिकृत वेबसाइटवर खात्री करा.',
    unverifiedIncomeNote: 'या योजनेची उत्पन्न मर्यादा संरचित स्वरूपात उपलब्ध नाही. अधिकृत वेबसाइटवर खात्री करा.',
    unverifiedStateNote: 'या योजनेची राज्य/अधिवास पात्रता संरचित स्वरूपात उपलब्ध नाही. अधिकृत वेबसाइटवर खात्री करा.',
    residenceLabel: 'रहिवासाचा प्रकार',
    residenceReq: (r) => `फक्त ${r} रहिवासी`,
    residenceMatchedNote: (r) => `तुमचा रहिवासाचा प्रकार (${r}) या योजनेच्या अटीशी जुळतो.`,
    residenceUnmatchedNote: (r) => `ही योजना केवळ ${r} रहिवाशांसाठी आहे.`,
    ruralWord: 'ग्रामीण',
    urbanWord: 'शहरी',
  },
};

export function formatINR(amount: number | null, language: Language = 'en'): string {
  if (amount === null || Number.isNaN(amount)) return ELIG_STRINGS[language].notProvided;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getEligibilityStatusLabel(
  status: EligibilityStatus,
  language: Language = 'en',
): string {
  return getTranslations(language).enums.eligibilityStatus[status];
}

export function normalizeEligibilityStatus(raw: string): EligibilityStatus {
  if (raw === 'eligible') return 'eligible';
  if (raw === 'potential' || raw === 'info') return 'potential';
  return 'not-eligible';
}

export function evaluateEligibility(
  scheme: Scheme,
  profile: CitizenProfile,
  language: Language = 'en',
): EligibilityAssessment {
  const s = ELIG_STRINGS[language];
  const t = getTranslations(language);
  const rows: EligibilityRuleResult[] = [];

  // 1. Age requirement
  if (scheme.hasStructuredAge === false) {
    rows.push({
      label: s.ageLabel,
      profileValue: profile.age !== null && !Number.isNaN(profile.age) ? `${profile.age} ${s.years}` : s.notProvided,
      requirement: s.officialCriteriaReq,
      status: 'missing',
      note: s.unverifiedAgeNote,
    });
  } else {
    const ageReq = scheme.ageMax >= 100 ? `${scheme.ageMin}${s.yearsPlus}` : `${scheme.ageMin} – ${scheme.ageMax} ${s.years}`;
    if (profile.age === null || Number.isNaN(profile.age)) {
      rows.push({
        label: s.ageLabel,
        profileValue: s.notProvided,
        requirement: ageReq,
        status: 'missing',
        note: s.ageMissingNote,
      });
    } else if (profile.age >= scheme.ageMin && profile.age <= scheme.ageMax) {
      rows.push({
        label: s.ageLabel,
        profileValue: `${profile.age} ${s.years}`,
        requirement: ageReq,
        status: 'matched',
        note: s.ageMatchedNote(scheme.shortName),
      });
    } else {
      rows.push({
        label: s.ageLabel,
        profileValue: `${profile.age} ${s.years}`,
        requirement: ageReq,
        status: 'unmatched',
        note: s.ageUnmatchedNote(profile.age, scheme.ageMin, scheme.ageMax),
      });
    }
  }

  // 2. State / Domicile requirement
  const profileStateLabel = profile.state ? translateValue(t.enums.states, profile.state) : s.notProvided;
  const schemeStateLabel = scheme.state === 'All India' ? s.allIndia : translateValue(t.enums.states, scheme.state);
  if (scheme.hasStructuredState === false) {
    rows.push({
      label: s.stateLabel,
      profileValue: profileStateLabel,
      requirement: s.officialCriteriaReq,
      status: 'missing',
      note: s.unverifiedStateNote,
    });
  } else {
    const stateMatched =
      scheme.state === 'All India' ||
      scheme.state === profile.state ||
      (Array.isArray(scheme.eligibilityStates) &&
        scheme.eligibilityStates.some((st) => st === 'All India' || st === profile.state));
    rows.push({
      label: s.stateLabel,
      profileValue: profileStateLabel,
      requirement: scheme.state === 'All India' ? s.allIndia : s.domicile(schemeStateLabel),
      status: !profile.state ? 'missing' : stateMatched ? 'matched' : 'unmatched',
      note: !profile.state
        ? s.stateMissingNote
        : scheme.state === 'All India'
          ? s.stateAllIndiaNote(profileStateLabel)
          : stateMatched
            ? s.stateMatchedNote(profileStateLabel)
            : s.stateUnmatchedNote(schemeStateLabel),
    });
  }

  // 2b. Residence type (Rural / Urban) when restricted by structured dataset field
  if (scheme.eligibilityResidence === 'rural' || scheme.eligibilityResidence === 'urban') {
    const reqRes = scheme.eligibilityResidence === 'rural' ? s.ruralWord : s.urbanWord;
    const profRes = profile.areaType === 'Rural' ? s.ruralWord : s.urbanWord;
    const resMatch =
      (scheme.eligibilityResidence === 'rural' && profile.areaType === 'Rural') ||
      (scheme.eligibilityResidence === 'urban' && profile.areaType === 'Urban');
    rows.push({
      label: s.residenceLabel,
      profileValue: profRes,
      requirement: s.residenceReq(reqRes),
      status: resMatch ? 'matched' : 'unmatched',
      note: resMatch ? s.residenceMatchedNote(profRes) : s.residenceUnmatchedNote(reqRes),
    });
  }

  // 3. Gender restriction (evaluated dynamically from scheme data)
  if (scheme.genderRestriction) {
    const reqGenderLabel = translateValue(t.enums.genders, scheme.genderRestriction);
    const profileGenderLabel = profile.gender ? translateValue(t.enums.genders, profile.gender) : s.notProvided;
    if (!profile.gender || profile.gender === 'Prefer not to say') {
      rows.push({
        label: s.genderLabel,
        profileValue: profileGenderLabel,
        requirement: s.genderOnlyReq(reqGenderLabel),
        status: 'missing',
        note: s.genderMissingNote(language === 'en' ? reqGenderLabel.toLowerCase() : reqGenderLabel),
      });
    } else if (profile.gender === scheme.genderRestriction) {
      rows.push({
        label: s.genderLabel,
        profileValue: profileGenderLabel,
        requirement: s.genderOnlyReq(reqGenderLabel),
        status: 'matched',
        note: s.genderMatchedNote(language === 'en' ? reqGenderLabel.toLowerCase() : reqGenderLabel),
      });
    } else {
      rows.push({
        label: s.genderLabel,
        profileValue: profileGenderLabel,
        requirement: s.genderOnlyReq(reqGenderLabel),
        status: 'unmatched',
        note: s.genderUnmatchedNote(language === 'en' ? reqGenderLabel.toLowerCase() : reqGenderLabel),
      });
    }
  }

  // 4. Persons with Disabilities (PwD) requirement
  if (scheme.requiresDisability) {
    if (!profile.hasDisability) {
      rows.push({
        label: s.disabilityLabel,
        profileValue: s.notIndicated,
        requirement: s.disabilityReq,
        status: 'unmatched',
        note: s.disabilityUnmatchedNone,
      });
    } else if (profile.disabilityPercentage === null) {
      rows.push({
        label: s.disabilityLabel,
        profileValue: s.disabilityMissingPctVal,
        requirement: s.disabilityReq40,
        status: 'missing',
        note: s.disabilityMissingPctNote,
      });
    } else if (profile.disabilityPercentage >= 40) {
      rows.push({
        label: s.disabilityLabel,
        profileValue: s.disabilityPctVal(profile.disabilityPercentage),
        requirement: s.disabilityReq40,
        status: 'matched',
        note: s.disabilityMatchedNote,
      });
    } else {
      rows.push({
        label: s.disabilityLabel,
        profileValue: s.disabilityPctVal(profile.disabilityPercentage),
        requirement: s.disabilityReq40,
        status: 'unmatched',
        note: s.disabilityUnmatchedLow,
      });
    }
  }

  // 5. Occupation or Education requirement (only enforce when scheme restricts occupations meaningfully)
  if (scheme.category === 'Education & Scholarships' && scheme.sourceType !== 'dataset') {
    const eduOk =
      Boolean(profile.highestEducation) && profile.highestEducation !== 'Below Class 10';
    rows.push({
      label: s.eduLabel,
      profileValue: profile.highestEducation ? translateValue(t.enums.educations, profile.highestEducation) : s.notProvided,
      requirement: scheme.educationRequirementText,
      status: !profile.highestEducation ? 'missing' : eduOk ? 'matched' : 'unmatched',
      note: !profile.highestEducation
        ? s.eduMissingNote
        : eduOk
          ? s.eduMatchedNote
          : s.eduUnmatchedNote,
    });
  } else if (scheme.allowedOccupations.length > 0 && scheme.allowedOccupations.length < 7) {
    const occOk =
      Boolean(profile.occupation) &&
      (scheme.allowedOccupations.includes(profile.occupation) ||
        scheme.allowedOccupations.includes('Other'));
    const profileOccLabel = profile.occupation ? translateValue(t.enums.occupations, profile.occupation) : s.notProvided;
    const allowedLabels = scheme.allowedOccupations.map((o) => translateValue(t.enums.occupations, o));
    rows.push({
      label: s.occLabel,
      profileValue: profileOccLabel,
      requirement: allowedLabels.join(' / '),
      status: !profile.occupation ? 'missing' : occOk ? 'matched' : 'unmatched',
      note: !profile.occupation
        ? s.occMissingNote
        : occOk
          ? s.occMatchedNote(profileOccLabel)
          : s.occUnmatchedNote(profileOccLabel, allowedLabels.slice(0, 3).join(', ')),
    });
  }

  // 6. Income requirement
  if (scheme.hasStructuredIncome === false) {
    rows.push({
      label: s.incomeLabel,
      profileValue: profile.annualIncome !== null ? `${formatINR(profile.annualIncome, language)} ${s.perYear}` : s.notProvided,
      requirement: s.officialCriteriaReq,
      status: 'missing',
      note: s.unverifiedIncomeNote,
    });
  } else if (scheme.incomeMax === null) {
    rows.push({
      label: s.incomeLabel,
      profileValue: profile.annualIncome !== null ? `${formatINR(profile.annualIncome, language)} ${s.perYear}` : s.noUpperCap,
      requirement: s.noIncomeCeiling,
      status: 'matched',
      note: s.incomeNoCapNote,
    });
  } else if (profile.annualIncome === null) {
    const cap = formatINR(scheme.incomeMax, language);
    rows.push({
      label: s.incomeLabel,
      profileValue: s.notProvided,
      requirement: s.upTo(cap),
      status: 'missing',
      note: s.incomeMissingNote(cap),
    });
  } else if (profile.annualIncome <= scheme.incomeMax) {
    const cap = formatINR(scheme.incomeMax, language);
    rows.push({
      label: s.incomeLabel,
      profileValue: `${formatINR(profile.annualIncome, language)} ${s.perYear}`,
      requirement: s.upTo(cap),
      status: 'matched',
      note: s.incomeMatchedNote(cap),
    });
  } else {
    const cap = formatINR(scheme.incomeMax, language);
    rows.push({
      label: s.incomeLabel,
      profileValue: `${formatINR(profile.annualIncome, language)} ${s.perYear}`,
      requirement: s.upTo(cap),
      status: 'unmatched',
      note: s.incomeUnmatchedNote(cap),
    });
  }

  // 7. Social category restriction (if defined on the scheme)
  if (scheme.allowedSocialCategories && scheme.allowedSocialCategories.length > 0) {
    const profileSoc = profile.socialCategory ? translateValue(t.enums.socialCategories, profile.socialCategory) : s.notProvided;
    const allowedSoc = scheme.allowedSocialCategories.map((c) => translateValue(t.enums.socialCategories, c)).join(' / ');
    if (!profile.socialCategory || profile.socialCategory === 'Prefer not to say') {
      rows.push({
        label: s.socialLabel,
        profileValue: profileSoc,
        requirement: allowedSoc,
        status: 'missing',
        note: s.socialMissingNote,
      });
    } else if (scheme.allowedSocialCategories.includes(profile.socialCategory)) {
      rows.push({
        label: s.socialLabel,
        profileValue: profileSoc,
        requirement: allowedSoc,
        status: 'matched',
        note: s.socialMatchedNote,
      });
    } else {
      rows.push({
        label: s.socialLabel,
        profileValue: profileSoc,
        requirement: allowedSoc,
        status: 'unmatched',
        note: s.socialUnmatchedNote(allowedSoc),
      });
    }
  }

  // 8. EWS certificate requirement (if defined)
  if (scheme.requiresEws) {
    rows.push({
      label: s.ewsLabel,
      profileValue: profile.ewsHolder ? s.confirmed : s.notConfirmed,
      requirement: s.ewsReq,
      status: profile.ewsHolder ? 'matched' : 'missing',
      note: profile.ewsHolder ? s.ewsMatchedNote : s.ewsMissingNote,
    });
  }

  // 9. Data-driven extra documentary requirement (no hardcoded scheme IDs!)
  if (scheme.extraRuleLabel && scheme.extraRuleReq) {
    const provided = scheme.extraRuleKey ? Boolean(profile[scheme.extraRuleKey]) : false;
    rows.push({
      label: scheme.extraRuleLabel,
      profileValue: provided ? s.confirmed : s.notProvided,
      requirement: scheme.extraRuleReq,
      status: provided ? 'matched' : 'missing',
      note: scheme.extraRuleNote || s.extraFallbackNote,
    });
  }

  // 10. Never assume unknown/unstructured criteria are satisfied:
  // If a scheme lacks fully structured rules (e.g., third-party text eligibility/exclusions),
  // require manual verification and resolve to "More Information Required" unless a hard rule failed.
  if (scheme.hasStructuredRules === false || Boolean(scheme.eligibilityText && !scheme.hasStructuredRules)) {
    rows.push({
      label: s.officialCriteriaLabel,
      profileValue: s.officialCriteriaVal,
      requirement: s.officialCriteriaReq,
      status: 'missing',
      note: s.officialCriteriaNote,
    });
  }

  const matchedCount = rows.filter((r) => r.status === 'matched').length;
  const unmatchedCount = rows.filter((r) => r.status === 'unmatched').length;
  const missingCount = rows.filter((r) => r.status === 'missing').length;

  // Strict, transparent rule-based verdict (zero hardcoded scheme exceptions):
  // - Any mandatory criterion failed  -> Not Eligible
  // - Zero failed, any missing info   -> More Information Required
  // - Zero failed, zero missing       -> Eligible
  let status: EligibilityStatus;
  if (unmatchedCount > 0) {
    status = 'not-eligible';
  } else if (missingCount > 0 || matchedCount === 0) {
    status = 'potential';
  } else {
    status = 'eligible';
  }

  return {
    schemeId: scheme.id,
    status,
    statusLabel: getEligibilityStatusLabel(status, language),
    rows,
    matchedCount,
    unmatchedCount,
    missingCount,
  };
}

export function calculateProfileCompletion(profile: CitizenProfile): number {
  const checks = [
    Boolean(profile.name.trim()),
    profile.age !== null,
    Boolean(profile.gender && profile.gender !== 'Prefer not to say'),
    Boolean(profile.state),
    Boolean(profile.district.trim()),
    Boolean(profile.occupation),
    profile.annualIncome !== null,
    Boolean(profile.incomeCategory),
    Boolean(profile.highestEducation),
    profile.interestedGroups.length > 0 || profile.interestedCategories.length > 0,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}
