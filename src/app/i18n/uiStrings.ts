export type Lang = 'en' | 'hi';

/** Occupation `value` matches `FormData.occupation` (API). */
export const OCCUPATION_DEFS = [
  { value: 'farmer' as const, en: 'Farmer', hi: 'किसान' },
  { value: 'student' as const, en: 'Student', hi: 'छात्र' },
  { value: 'self_employed' as const, en: 'Self-Employed', hi: 'स्वरोजगार' },
  { value: 'salaried' as const, en: 'Salaried', hi: 'नौकरीपेशा' },
  { value: 'unemployed' as const, en: 'Unemployed', hi: 'बेरोजगार' },
  { value: 'housewife' as const, en: 'Homemaker', hi: 'गृहिणी' },
  { value: 'business_owner' as const, en: 'Business Owner', hi: 'व्यवसायी' },
  { value: 'retired' as const, en: 'Retired', hi: 'सेवानिवृत्त' },
  { value: 'daily_wage_worker' as const, en: 'Daily Wage Worker', hi: 'दिहाड़ी मज़दूर' },
  { value: 'other' as const, en: 'Other', hi: 'अन्य' },
];

export const INCOME_LEVELS: Record<Lang, string[]> = {
  en: [
    'Below ₹1 Lakh',
    '₹1 – 3 Lakhs',
    '₹3 – 5 Lakhs',
    '₹5 – 10 Lakhs',
    'Above ₹10 Lakhs',
  ],
  hi: [
    '₹1 लाख से कम',
    '₹1 – 3 लाख',
    '₹3 – 5 लाख',
    '₹5 – 10 लाख',
    '₹10 लाख से अधिक',
  ],
};

export const GENDER_KEYS = ['Male', 'Female', 'Other'] as const;
export type GenderKey = (typeof GENDER_KEYS)[number];

export function genderLabel(lang: Lang, key: string): string {
  const map: Record<Lang, Record<string, string>> = {
    en: { Male: 'Male', Female: 'Female', Other: 'Other' },
    hi: { Male: 'पुरुष', Female: 'महिला', Other: 'अन्य' },
  };
  return map[lang][key] ?? key;
}

const SPECIAL_DEFS = [
  { key: 'minor' as const, en: 'Minor', hi: 'नाबालिग' },
  { key: 'senior' as const, en: 'Senior Citizen (60+)', hi: 'वरिष्ठ नागरिक (60+)' },
  { key: 'divyang' as const, en: 'Divyang (Disabled)', hi: 'दिव्यांग' },
  { key: 'widow' as const, en: 'Widow', hi: 'विधवा' },
];

export function specialStatusList(lang: Lang) {
  return SPECIAL_DEFS.map(s => ({ key: s.key, label: lang === 'hi' ? s.hi : s.en }));
}

const CATEGORY_DEFS = [
  {
    value: 'SC/ST' as const,
    label: { en: 'SC/ST', hi: 'अनुसूचित जाति/जनजाति' },
    desc: { en: 'Scheduled Caste/Tribe', hi: 'अनुसूचित जाति/जनजाति' },
  },
  {
    value: 'OBC' as const,
    label: { en: 'OBC', hi: 'अन्य पिछड़ा वर्ग' },
    desc: { en: 'Other Backward Class', hi: 'अन्य पिछड़ा वर्ग' },
  },
  {
    value: 'GENERAL' as const,
    label: { en: 'GENERAL', hi: 'सामान्य' },
    desc: { en: 'General Category', hi: 'सामान्य वर्ग' },
  },
];

export function categoryOptions(lang: Lang) {
  return CATEGORY_DEFS.map(c => ({
    value: c.value,
    label: c.label[lang],
    desc: c.desc[lang],
  }));
}

export function occupationLabel(lang: Lang, value: string): string {
  const o = OCCUPATION_DEFS.find(x => x.value === value);
  if (!o) return value;
  return lang === 'hi' ? o.hi : o.en;
}

export function resultsIncomeLabel(lang: Lang, level: number): string {
  const arr = lang === 'hi' ? RESULTS_INCOME_HI : RESULTS_INCOME_EN;
  return arr[level] ?? 'N/A';
}

const RESULTS_INCOME_EN = ['Below ₹1L', '₹1-3L', '₹3-5L', '₹5-10L', 'Above ₹10L'];
const RESULTS_INCOME_HI = ['₹1L से कम', '₹1-3L', '₹3-5L', '₹5-10L', '₹10L+'];

export function bplDisplay(lang: Lang, status: string): string {
  const na = lang === 'hi' ? 'उपलब्ध नहीं' : 'N/A';
  if (status === 'yes') return lang === 'hi' ? 'बीपीएल कार्ड धारक' : 'BPL Card Holder';
  if (status === 'no') return lang === 'hi' ? 'गैर-बीपीएल' : 'Non-BPL';
  return na;
}

export function formStrings(lang: Lang) {
  const L = lang === 'hi';
  return {
    tagline: 'आपकी योजना, आपके पास',
    heroPrompt: L ? 'अपने बारे में बताएं' : 'Tell us about yourself',
    stepLabel: L ? 'चरण 1 / 2' : 'Step 1 of 2',
    percentComplete: (n: number) => (L ? `${n}% पूर्ण` : `${n}% Complete`),
    fullName: L ? 'पूरा नाम' : 'Full name',
    fullNamePh: L ? 'अपना पूरा नाम लिखें' : 'Enter your full name',
    gender: L ? 'लिंग' : 'Gender',
    age: L ? 'आयु' : 'Age',
    yearsOld: L ? 'वर्ष' : 'years old',
    state: L ? 'राज्य' : 'State',
    selectState: L ? 'राज्य चुनें' : 'Select state',
    searchStatePh: L ? 'राज्य खोजें…' : 'Search state…',
    city: L ? 'शहर / ज़िला' : 'City / district',
    cityPh: L ? 'अपना शहर लिखें' : 'Enter your city',
    occupation: L ? 'व्यवसाय' : 'Occupation',
    selectOccupation: L ? 'व्यवसाय चुनें' : 'Select occupation',
    annualIncome: L ? 'वार्षिक पारिवारिक आय' : 'Annual family income',
    incomeLow: L ? 'न्यूनतम' : 'Lowest',
    incomeHigh: L ? 'अधिकतम' : 'Highest',
    bpl: L ? 'बीपीएल स्थिति' : 'BPL status',
    bplYes: L ? 'बीपीएल कार्ड है' : 'Have BPL card',
    bplNo: L ? 'बीपीएल कार्ड नहीं' : 'No BPL card',
    reservation: L ? 'आरक्षण श्रेणी' : 'Reservation category',
    specialStatus: L ? 'विशेष स्थिति' : 'Special status',
    helpTitle: L ? 'हम कैसे मदद करें?' : 'How can we help?',
    helpPh: L
      ? 'अपनी समस्या या ज़रूरत विस्तार से लिखें (जैसे बेटी की पढ़ाई के लिए आर्थिक सहायता, छोटा व्यवसाय शुरू करना…)।'
      : "Describe what you need (e.g. help for a child's education, starting a small business…).",
    helpHint: L ? 'जितना संभव हो विस्तार से लिखें' : 'Be as detailed as possible',
    findSchemes: L ? 'योजनाएँ खोजें' : 'Find schemes',
    analyzing: L ? 'विश्लेषण हो रहा है…' : 'Analyzing…',
    footerSecure: L
      ? '🔒 आपका डेटा सुरक्षित है और केवल योग्य योजनाएँ खोजने के लिए उपयोग होता है'
      : '🔒 Your data is secure and used only to find eligible schemes',
    voiceUnsupported: L
      ? 'इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है। कृपया Chrome या Edge आज़माएँ।'
      : 'Voice input is not available in this browser. Try Chrome or Edge.',
    voiceBrowserTitle: L
      ? 'ब्राउज़र में बोलें (तेज़, UI भाषा: हिंदी/अंग्रेज़ी)'
      : 'Speak in browser (fast; follows UI language Hindi/English)',
    voiceMicDenied: L
      ? 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग्स में अनुमति दें।'
      : 'Microphone permission denied. Allow access in your browser settings.',
    voiceMicError: L ? 'माइक्रोफ़ोन शुरू नहीं हो सका।' : 'Could not start microphone.',
    voiceSpeechNetwork: L
      ? 'आवाज़ पहचान सेवा तक नहीं पहुँच सकी (नेटवर्क)। इंटरनेट जाँचें और फिर कोशिश करें।'
      : 'Speech recognition could not reach the service (network). Check your connection and try again.',
    voiceSpeechNoSpeech: L
      ? 'कोई आवाज़ नहीं सुनी गई। माइक पास रखें और फिर कोशिश करें।'
      : 'No speech was detected. Speak closer to the mic and try again.',
    voiceInsecureContext: L
      ? 'आवाज़ इनपुट के लिए सुरक्षित पृष्ठ (HTTPS या localhost) खोलें।'
      : 'Voice input needs a secure page (HTTPS or localhost).',
  };
}

export function resultsStrings(lang: Lang) {
  const L = lang === 'hi';
  return {
    na: L ? 'उपलब्ध नहीं' : 'N/A',
    back: L ? 'वापस' : 'Back',
    downloadReport: L ? 'रिपोर्ट डाउनलोड' : 'Download Report',
    reportSubtitle: L ? 'आपकी निजी योजना पात्रता रिपोर्ट' : 'Your personalized scheme eligibility report',
    detectedFocus: L ? 'पहचाना गया फोकस' : 'Detected focus',
    communityMember: L ? 'समुदाय सदस्य' : 'Community member',
    age: L ? 'आयु' : 'Age',
    years: L ? 'वर्ष' : 'years',
    location: L ? 'स्थान' : 'Location',
    occupation: L ? 'व्यवसाय' : 'Occupation',
    income: L ? 'आय' : 'Income',
    category: L ? 'श्रेणी' : 'Category',
    bplStatus: L ? 'बीपीएल स्थिति' : 'BPL status',
    govtSchemes: L ? 'सरकारी योजनाएँ' : 'Government schemes',
    schemesMatched: (n: number) =>
      L
        ? `${n} योजनाएँ आपके प्रोफ़ाइल से मेल खाती हैं`
        : `${n} scheme${n === 1 ? '' : 's'} matched your profile`,
    noSchemes: L
      ? 'कोई योजना नहीं मिली। कृपया विवरण बदलकर पुनः प्रयास करें।'
      : 'No schemes returned. Try adjusting your details or help description.',
    benefit: L ? 'लाभ' : 'Benefit',
    deadline: L ? 'अंतिम तिथि' : 'Deadline',
    applyNow: L ? 'अभी आवेदन करें' : 'Apply now',
    ngoTitle: L ? 'एनजीओ सहायता नेटवर्क' : 'NGO support network',
    ngoSubtitle: L ? 'आवेदन में मदद करने वाले संगठन' : 'Organizations that can help you apply',
    noNgos: L ? 'इस प्रोफ़ाइल के लिए कोई एनजीओ सुझाव नहीं।' : 'No NGO matches were returned for this profile.',
    specialty: L ? 'विशेषज्ञता' : 'Specialty',
    connectNow: L ? 'अभी जुड़ें →' : 'Connect now →',
    footer: L
      ? 'डेटा सुरक्षित रूप से प्रोसेस होता है • परिणाम संकेतक हैं • अंतिम पात्रता के लिए आधिकारिक पोर्टल देखें'
      : 'Data processed securely • Results are indicative • Visit official portals for final eligibility',
  };
}

export function loadingStrings(lang: Lang) {
  const L = lang === 'hi';
  return {
    title: L ? 'आपकी योजनाएँ खोजी जा रही हैं' : 'Finding your schemes',
    subtitle: L
      ? 'आपकी प्रोफ़ाइल की 500+ सरकारी योजनाओं से तुलना की जा रही है…'
      : 'Analyzing your profile against 500+ government schemes…',
    pill: L ? 'सरकारी योजनाओं के लिए पात्रता जाँच' : 'Checking eligibility against government schemes',
  };
}

export function chromeStrings(lang: Lang) {
  const L = lang === 'hi';
  return {
    themeLight: L ? 'हल्का' : 'Light',
    themeDark: L ? 'गहरा' : 'Dark',
    themeNextLight: L ? 'हल्का मोड' : 'Light mode',
    themeNextDark: L ? 'गहरा मोड' : 'Dark mode',
    /** Label on the button: switch to the other UI language. */
    langButton: L ? 'English' : 'हिंदी',
    langButtonTitle: L ? 'Switch to English' : 'हिंदी में देखें',
    errorGeneric: L ? 'कुछ गलत हुआ। कृपया पुनः प्रयास करें।' : 'Something went wrong. Please try again.',
  };
}
