/**
 * Jan Sampark floating chatbot — knowledge base + reply generation.
 * Ported from enhanced vanilla logic; pure functions for use in React.
 */

export interface SchemeEntry {
  name: string;
  fullName?: string;
  description: string;
  benefit: string;
  eligibility: string;
  documents: string;
  application: string;
  helpline: string;
  link: string;
}

export interface UserChatContext {
  name?: string;
  state?: string;
  city?: string;
  occupation?: string;
  age?: number;
  gender?: string;
  bpl?: boolean;
  category?: string;
  specialStatus?: Record<string, boolean>;
}

export const CHATBOT_SUGGESTIONS = [
  'PM Kisan scheme',
  'Ayushman Bharat',
  'Education scholarship',
  'Business loan',
  'Old age pension',
  'Women schemes',
  'How to apply?',
  'Documents needed',
  'Helpline numbers',
];

export const SCHEMES: Record<string, SchemeEntry> = {
  'pm kisan': {
    name: 'PM Kisan Samman Nidhi',
    fullName: 'Pradhan Mantri Kisan Samman Nidhi',
    description: 'Income support scheme for small and marginal farmers',
    benefit: '₹6,000 per year in three equal installments',
    eligibility: 'Small and marginal farmers with cultivable land',
    documents: 'Aadhar card, Land ownership papers, Bank account',
    application: 'Online at pmkisan.gov.in or at local agriculture office',
    helpline: '155261',
    link: 'https://pmkisan.gov.in',
  },
  'ayushman bharat': {
    name: 'Ayushman Bharat - PMJAY',
    fullName: 'Pradhan Mantri Jan Arogya Yojana',
    description: "World's largest government health insurance scheme",
    benefit: '₹5 lakh per family per year health cover',
    eligibility: 'Families in SECC database (BPL families)',
    documents: 'Aadhar card, Ration card',
    application: 'At any empaneled hospital or CSC center',
    helpline: '1800-111-565',
    link: 'https://pmjay.gov.in',
  },
  ujjwala: {
    name: 'Pradhan Mantri Ujjwala Yojana',
    description: 'Free LPG connection for women from BPL families',
    benefit: 'Free LPG connection with financial assistance',
    eligibility: 'Women from BPL families',
    documents: 'Aadhar, Ration card, Bank account',
    application: 'At nearest LPG distributor',
    helpline: '1800-266-6696',
    link: 'https://pmujjwalayojana.com',
  },
  'pm awas': {
    name: 'Pradhan Mantri Awas Yojana',
    description: 'Housing scheme for urban and rural poor',
    benefit: '₹1.5-2.5 lakh subsidy for house construction',
    eligibility: 'EWS/LIG families, BPL families',
    documents: 'Aadhar, Land papers, Income certificate',
    application: 'pmaymis.gov.in or local municipality',
    helpline: '1800-11-3377',
    link: 'https://pmaymis.gov.in',
  },
  'mudra loan': {
    name: 'Pradhan Mantri Mudra Yojana',
    description: 'Loans for small businesses and entrepreneurs',
    benefit: 'Loans up to ₹10 lakh without collateral',
    eligibility: 'Small business owners, entrepreneurs',
    documents: 'Business plan, Aadhar, Bank account',
    application: 'At any bank branch or online',
    helpline: '1800-180-4444',
    link: 'https://mudra.org.in',
  },
  'stand up india': {
    name: 'Stand Up India Scheme',
    description: 'Loans for SC/ST and women entrepreneurs',
    benefit: '₹10 lakh to ₹1 crore loan',
    eligibility: 'SC/ST or Women entrepreneurs',
    documents: 'Business plan, Caste certificate, Aadhar',
    application: 'At any bank branch',
    helpline: '1800-111-111',
    link: 'https://standupmitra.in',
  },
  'national scholarship': {
    name: 'National Scholarship Portal',
    description: 'Centralized scholarship platform for students',
    benefit: 'Scholarships up to ₹20,000/year',
    eligibility: 'Meritorious students from economically weaker sections',
    documents: 'Marksheet, Income certificate, Aadhar',
    application: 'scholarships.gov.in',
    helpline: '1800-111-555',
    link: 'https://scholarships.gov.in',
  },
  'old age pension': {
    name: 'Indira Gandhi National Old Age Pension',
    description: 'Monthly pension for elderly citizens',
    benefit: '₹1,000-2,000 per month',
    eligibility: 'Citizens above 60 years from BPL families',
    documents: 'Age proof, BPL certificate, Bank account',
    application: 'Local social welfare office',
    helpline: '1800-180-2222',
    link: 'https://socialwelfare.gov.in',
  },
  'widow pension': {
    name: 'Widow Pension Scheme',
    description: 'Financial support for widows',
    benefit: '₹1,000-2,000 per month',
    eligibility: 'Widows from BPL families',
    documents: "Husband's death certificate, Aadhar",
    application: 'Local social welfare office',
    helpline: '1800-180-2222',
    link: 'https://socialwelfare.gov.in',
  },
  'pm matritva': {
    name: 'Pradhan Mantri Matritva Vandana Yojana',
    description: 'Maternity benefit for pregnant women',
    benefit: '₹5,000 cash incentive',
    eligibility: 'Pregnant women (first child)',
    documents: 'Maternity card, Aadhar, Bank account',
    application: 'At Anganwadi center or health department',
    helpline: '1800-11-4400',
    link: 'https://wcd.nic.in',
  },
  'beti bachao': {
    name: 'Beti Bachao Beti Padhao',
    description: 'Program for girl child education and welfare',
    benefit: 'Educational support, awareness programs',
    eligibility: 'Girl children, families with girl child',
    documents: 'Birth certificate, School admission proof',
    application: 'Local education or women welfare office',
    helpline: '181',
    link: 'https://wcd.nic.in',
  },
  'pm surya ghar': {
    name: 'PM Surya Ghar Yojana',
    description: 'Solar panel subsidy scheme',
    benefit: '40% subsidy on solar panels (up to ₹78,000)',
    eligibility: 'Homeowners with rooftop space',
    documents: 'Electricity bill, Aadhar, Property papers',
    application: 'pmsuryaghar.gov.in',
    helpline: '1800-180-3333',
    link: 'https://pmsuryaghar.gov.in',
  },
};

export const DEPARTMENTS: Record<string, string> = {
  electricity: 'Uttarakhand Power Corporation Limited (UPCL) - 1912',
  water: 'Jal Sansthan - 1800-180-1111',
  healthcare: 'Health Department - 104',
  agriculture: 'Agriculture Department - 155261',
  education: 'Education Department - 1800-111-555',
  'social welfare': 'Social Welfare Department - 1800-180-2222',
  'women welfare': 'Women Welfare Department - 181',
  revenue: 'Revenue Department - 1800-180-1551',
};

export const FAQS: Record<string, string> = {
  'how to apply':
    'To apply for any government scheme, follow these steps:\n1. Check your eligibility on official website\n2. Gather required documents (Aadhar, income certificate, etc.)\n3. Visit the official portal or nearest government office\n4. Fill application form online or offline\n5. Submit documents and get acknowledgment\n6. Track application status online',
  'documents needed':
    'Common documents required for government schemes:\n• Aadhar Card (mandatory)\n• Ration Card / BPL Certificate\n• Income Certificate\n• Caste Certificate (if applicable)\n• Bank Account with IFSC\n• Passport size photographs\n• Land papers (for agriculture/housing schemes)\n• Age proof (birth certificate, school certificate)',
  'eligibility check':
    'To check your eligibility:\n1. Visit scheme official website\n2. Look for "Eligibility Criteria" section\n3. Check if you match requirements (income, category, occupation)\n4. Use online eligibility calculator if available\n5. Visit nearest government office for assistance',
  'application status':
    'To check application status:\n1. Visit scheme portal\n2. Click on "Track Application" or "Status"\n3. Enter application number or Aadhar\n4. View current status\n5. Contact helpline if status unclear',
  'helpline numbers':
    'Important Helplines:\n• Central Helpline: 1800-11-3377\n• Health Helpline: 104\n• Women Helpline: 181\n• Farmer Helpline: 155261\n• Senior Citizen Helpline: 14567\n• Child Helpline: 1098',
};

export function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Bold **text**, newlines, plain URLs → safe HTML for bot bubbles */
export function formatBotReply(text: string): string {
  let s = escapeHtml(text);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\n/g, '<br />');
  s = s.replace(/(https?:\/\/[^\s<"]+)/g, m => {
    const rawHref = m.replace(/&amp;/g, '&');
    return `<a href="${escapeHtml(rawHref)}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;text-decoration:underline">${m}</a>`;
  });
  return s;
}

export function loadUserChatContext(): UserChatContext {
  try {
    const raw =
      localStorage.getItem('userFormData') ??
      localStorage.getItem('jan-sampark-profile') ??
      localStorage.getItem('jan-sampark-last-profile');
    if (!raw) return {};
    const data = JSON.parse(raw) as Record<string, unknown>;
    const spec = data.specialStatus as Record<string, boolean> | undefined;
    const age = data.age;
    return {
      name: typeof data.fullName === 'string' ? data.fullName : undefined,
      state: typeof data.state === 'string' ? data.state : undefined,
      city: typeof data.city === 'string' ? data.city : undefined,
      occupation: typeof data.occupation === 'string' ? data.occupation : undefined,
      age: typeof age === 'number' ? age : typeof age === 'string' ? parseInt(age, 10) : undefined,
      gender: typeof data.gender === 'string' ? data.gender : undefined,
      bpl:
        data.bpl === 'yes' ||
        data.bpl === true ||
        data.bplStatus === 'yes',
      category:
        typeof data.category === 'string'
          ? data.category
          : typeof data.reservation === 'string'
            ? data.reservation
            : undefined,
      specialStatus: spec && typeof spec === 'object' ? spec : undefined,
    };
  } catch {
    return {};
  }
}

function formatSchemeResponse(scheme: SchemeEntry): string {
  return ` **${scheme.name}** ${scheme.fullName ? `(${scheme.fullName})` : ''}

 **Description**: ${scheme.description || 'Government welfare scheme'}

 **Benefits**: ${scheme.benefit}

 **Eligibility**: ${scheme.eligibility}

 **Documents Required**: ${scheme.documents}

 **How to Apply**: ${scheme.application}

 **Helpline**: ${scheme.helpline}

 **Website**: ${scheme.link}

Would you like help with the application process?`;
}

function checkEligibility(ctx: UserChatContext): string {
  if (!ctx.name) {
    return `To check your eligibility, please first fill out your details on the main form. Click "Find Schemes" to get personalized results!`;
  }

  const eligible: string[] = [];
  const age = typeof ctx.age === 'number' && !Number.isNaN(ctx.age) ? ctx.age : 0;
  const occ = (ctx.occupation || '').toLowerCase();
  const female = (ctx.gender || '').toLowerCase() === 'female';

  if (occ === 'farmer') {
    eligible.push('✅ PM Kisan Samman Nidhi - ₹6,000/year');
    eligible.push('✅ PM-KUSUM - subsidy on solar pumps (check mnre.gov.in)');
  }

  if (ctx.bpl) {
    eligible.push('✅ Ayushman Bharat - ₹5 lakh health insurance');
    eligible.push('✅ PM Awas Yojana - Housing subsidy');
    eligible.push('✅ Ujjwala Yojana - Free LPG connection');
  }

  if (female) {
    eligible.push('✅ Stand Up India - Business loan up to ₹1 crore');
    eligible.push('✅ PM Matritva Vandana - ₹5,000 maternity benefit');
  }

  if (age >= 60) {
    eligible.push('✅ Old Age Pension - ₹1,000-2,000/month');
  }

  if (occ === 'student') {
    eligible.push('✅ National Scholarship Portal - Various scholarships');
  }

  if (ctx.specialStatus?.widow) {
    eligible.push('✅ Widow Pension Scheme - Monthly financial support');
  }

  if (eligible.length > 0) {
    return ` **Based on your profile** (${ctx.occupation}, ${ctx.age} years, ${ctx.bpl ? 'BPL' : 'Non-BPL'}):

${eligible.join('\n')}

Would you like details about any specific scheme?`;
  }

  return ` **Based on your profile** (${ctx.occupation}, ${ctx.age} years):

You may be eligible for various schemes. Please fill out the complete form on the main page for a detailed eligibility check.

General schemes you can explore:
• PM Kisan (if farmer)
• National Scholarship Portal (if student)
• Ayushman Bharat (if BPL)
• Old Age Pension (if 60+ years)

Would you like more information about any specific scheme?`;
}

function getElectricityInfo(ctx: UserChatContext): string {
  return ` **Electricity & Energy Support**

**PM Surya Ghar Yojana**
• 40% subsidy on solar panels (up to ₹78,000)
• Apply at: pmsuryaghar.gov.in

**Ujjwala Yojana**
• Free LPG connection for BPL families
• Apply at nearest LPG distributor

**Electricity Helpline**: 1912

**State Electricity Board**: ${ctx.state || 'Your state'} Power Corporation

Need help with electricity bill subsidy or new connection?`;
}

function getWaterInfo(ctx: UserChatContext): string {
  return `💧 **Water Supply & Jal Jeevan Mission**

**Jal Jeevan Mission**
• Functional household tap connections in rural areas
• Apply at: jaljeevanmission.gov.in

**Water Supply Helpline**: 1800-180-1111

**State Water Department**: ${ctx.state || 'Your state'} Jal Sansthan

For water supply complaints, contact your local municipal office or call the helpline above.`;
}

function getHealthInfo(ctx: UserChatContext): string {
  return ` **Healthcare Schemes & Support**

**Ayushman Bharat (PM-JAY)**
• ₹5 lakh health insurance per family
• Eligible: Families in SECC database
• Apply at: pmjay.gov.in or empaneled hospitals
• Helpline: 1800-111-565

**PM Matritva Vandana**
• ₹5,000 for pregnant women
• Apply at Anganwadi center

**Health Helpline**: 104
**Ambulance**: 108

Would you like help finding empaneled hospitals in ${ctx.city || 'your area'}?`;
}

function getFarmerInfo(ctx: UserChatContext): string {
  return ` **Farmer Welfare Schemes**

**PM Kisan Samman Nidhi**
• ₹6,000/year financial support
• Apply at: pmkisan.gov.in
• Helpline: 155261

**PM-KUSUM Scheme**
• Subsidy on solar pumps
• Apply at: pmkusum.mnre.gov.in

**Soil Health Card Scheme**
• Free soil testing
• Apply at local agriculture office

**PM Fasal Bima Yojana**
• Crop insurance against natural calamities

Based on your profile as a ${ctx.occupation === 'farmer' ? 'farmer' : 'user'}, you may be eligible for multiple schemes. Need details about any specific scheme?`;
}

function getEducationInfo(ctx: UserChatContext): string {
  return ` **Education & Scholarship Schemes**

**National Scholarship Portal**
• Scholarships up to ₹20,000/year
• Apply at: scholarships.gov.in
• Helpline: 1800-111-555

**PM Young Achievers Scholarship**
• For meritorious SC/ST/OBC students
• Apply through state education department

**Mid-Day Meal Scheme**
• Free nutritious meals for school children
• Implemented in government schools

**Documents Needed**: Marksheets, Income certificate, Caste certificate (if applicable), Aadhar

${ctx.occupation === 'student' ? 'As a student, you should check the National Scholarship Portal first!' : 'If you are a student or applying for a child, start with the National Scholarship Portal.'}`;
}

function getBusinessInfo(ctx: UserChatContext): string {
  const female = (ctx.gender || '').toLowerCase() === 'female';
  return ` **Business & Loan Schemes**

**Mudra Loan Scheme**
• Loans up to ₹10 lakh without collateral
• Apply at any bank branch
• Helpline: 1800-180-4444

**Stand Up India**
• ₹10 lakh - ₹1 crore for SC/ST/Women entrepreneurs
• Apply at any bank branch
• Helpline: 1800-111-111

**PM Employment Generation Programme**
• Subsidy for new businesses
• Apply through KVIC

**Documents Needed**: Business plan, Aadhar, Bank account, Caste certificate (if applicable)

${female ? 'As a woman entrepreneur, you may qualify for Stand Up India scheme!' : ''}`;
}

function getPensionInfo(ctx: UserChatContext): string {
  const age = typeof ctx.age === 'number' && !Number.isNaN(ctx.age) ? ctx.age : 0;
  return ` **Pension & Senior Citizen Schemes**

**Indira Gandhi National Old Age Pension**
• ₹1,000-2,000 per month
• Eligibility: 60+ years, BPL families
• Helpline: 1800-180-2222

**Widow Pension Scheme**
• Monthly financial support for widows
• Apply at social welfare office

**Senior Citizen Helpline**: 14567

${age >= 60 ? '✅ Based on your age, you may qualify for Old Age Pension!' : `You are ${age || '—'} years old. Old Age Pension is available for citizens 60+ years.`}

**Documents Needed**: Age proof, BPL certificate, Bank account`;
}

function getWomenInfo(ctx: UserChatContext): string {
  const female = (ctx.gender || '').toLowerCase() === 'female';
  return ` **Women Empowerment Schemes**

**Stand Up India**
• ₹10 lakh - ₹1 crore loan for women entrepreneurs
• Helpline: 1800-111-111

**Beti Bachao Beti Padhao**
• Education and welfare support for girls
• Helpline: 181

**One Stop Centre Scheme**
• Support for women affected by violence
• Helpline: 181

**Working Women Hostel**
• Safe accommodation for working women
• Apply at women welfare department

**Women Helpline**: 181

${female ? 'As a woman, you may qualify for multiple schemes. Which area interests you — business, education, or safety?' : 'These schemes are available for women in your family as well!'}`;
}

function getHousingInfo(ctx: UserChatContext): string {
  return ` **Housing Schemes**

**PM Awas Yojana**
• ₹1.5-2.5 lakh subsidy for house construction
• Eligibility: EWS/LIG, BPL families
• Apply at: pmaymis.gov.in
• Helpline: 1800-11-3377

**Documents Needed**:
• Aadhar card
• Land ownership papers
• Income certificate
• Bank account details

${ctx.bpl ? '✅ You may qualify for PM Awas Yojana based on your BPL status!' : 'Check if you belong to EWS/LIG category for eligibility.'}`;
}

function getSolarInfo(): string {
  return ` **Solar Energy Schemes**

**PM Surya Ghar Yojana**
• 40% subsidy on solar panels
• Up to ₹78,000 benefit
• Apply at: pmsuryaghar.gov.in
• Helpline: 1800-180-3333

**Benefits**:
• Save ₹10,000-20,000/year on electricity bills
• Government subsidy covers major cost
• Easy installation process

**Documents**: Electricity bill, Aadhar, Property papers`;
}

function getDefaultResponse(): string {
  return ` I understand you're asking about that. Let me help you!

Here are some things I can assist with:

 **Government Schemes**: Ask about PM Kisan, Ayushman Bharat, Ujjwala, Mudra Loan
 **Eligibility**: "Am I eligible for PM Kisan?"
 **Documents**: "What documents needed for scholarship?"
 **Portals**: "Where to apply for health insurance?"
 **Healthcare**: "Health insurance, maternity benefits"
 **Education**: "Scholarships, student benefits"
 **Agriculture**: "Farmer schemes, subsidies"
 **Women**: "Women empowerment schemes"
 **Pension**: "Old age pension, widow pension"

Please rephrase your question or choose from the suggestions above!`;
}

/** Typing delay ms — similar feel to original chatbot */
export function computeReplyDelayMs(response: string, userMessage: string): number {
  return Math.min(1600, Math.max(380, 280 + response.length * 6 + userMessage.length * 4));
}

export type ChatbotTopic = 'scheme' | 'department' | 'faq' | 'intent' | 'default' | 'followup' | 'closing';

export interface ChatbotReplyResult {
  text: string;
  /** Stable key in SCHEMES when the last bot turn was a scheme card — used for follow-ups */
  schemeKey: string | null;
  topic: ChatbotTopic;
}

export interface ChatbotConversationState {
  lastSchemeKey: string | null;
}

function isPoliteClosing(raw: string): boolean {
  const s = raw.trim();
  return /^(thanks?|thank you|thank you very much|thx|shukriya|dhanyawad|धन्यवाद|bye|goodbye|ok thanks|thanks a lot)\s*[!.,❤️\s]*$/i.test(
    s
  );
}

/** Short replies that continue the last scheme topic */
function tryFollowUpReply(
  raw: string,
  lastSchemeKey: string | null
): ChatbotReplyResult | null {
  if (!lastSchemeKey) return null;
  const scheme = SCHEMES[lastSchemeKey];
  if (!scheme) return null;

  const msg = raw.toLowerCase().trim();

  const trivialYes =
    /^(yes|yeah|yep|yup|ok|okay|sure|right|please|haan|हाँ|hmm|hm|ji|जी)\s*[!.,]*$/i.test(raw.trim());
  const wantsMore =
    trivialYes ||
    /\b(tell me more|more detail|more info|what next|and then|go on|continue)\b/i.test(msg);

  if (wantsMore) {
    return {
      text: `For **${scheme.name}**, here’s a clear next step:\n\n🔗 **Apply**: ${scheme.application}\n\n📞 **Helpline**: ${scheme.helpline}\n🌐 **Portal**: ${scheme.link}\n\nYou can also ask: **documents**, **eligibility**, **benefits**, or **description**.`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('document') || msg.includes('दस्तावेज़') || msg.includes('dastavez')) {
    return {
      text: `📄 **Documents for ${scheme.name}**:\n\n${scheme.documents}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (
    msg.includes('apply') ||
    msg.includes('application') ||
    msg.includes('where to') ||
    msg.includes('how do i') ||
    msg.includes('कैसे आवेदन') ||
    msg.includes('आवेदन')
  ) {
    return {
      text: `🔗 **How to apply — ${scheme.name}**:\n\n${scheme.application}\n\n🌐 **Website**: ${scheme.link}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('helpline') || msg.includes('phone') || msg.includes('call') || msg.includes('number') || msg.includes('हैल्पलाइन')) {
    return {
      text: `📞 **Helpline for ${scheme.name}**: ${scheme.helpline}\n\n🌐 **Website**: ${scheme.link}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('eligib') || msg.includes('who can') || msg.includes('पात्र')) {
    return {
      text: `✅ **Eligibility — ${scheme.name}**:\n\n${scheme.eligibility}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('benefit') || msg.includes('kitna') || msg.includes('money') || msg.includes('amount') || msg.includes('लाभ')) {
    return {
      text: `💰 **Benefits — ${scheme.name}**:\n\n${scheme.benefit}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('website') || msg.includes('link') || msg.includes('url') || msg.includes('portal')) {
    return {
      text: `🌐 **Official link — ${scheme.name}**:\n${scheme.link}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  if (msg.includes('what is') || msg.includes('about') || msg.includes('explain') || msg.includes('describe')) {
    return {
      text: `📌 **About ${scheme.name}**:\n\n${scheme.description}`,
      schemeKey: lastSchemeKey,
      topic: 'followup',
    };
  }

  return null;
}

export function generateChatbotReply(
  userMessage: string,
  ctx: UserChatContext,
  convo: ChatbotConversationState = { lastSchemeKey: null }
): ChatbotReplyResult {
  const raw = userMessage.trim();
  const msg = raw.toLowerCase();

  if (isPoliteClosing(raw)) {
    return {
      text: "You're welcome! Ask me anytime about schemes, documents, or helplines — or use the chips below.",
      schemeKey: null,
      topic: 'closing',
    };
  }

  const followUp = tryFollowUpReply(raw, convo.lastSchemeKey);
  if (followUp) return followUp;

  for (const [key, scheme] of Object.entries(SCHEMES)) {
    if (
      msg.includes(key) ||
      msg.includes(scheme.name.toLowerCase()) ||
      (scheme.fullName && msg.includes(scheme.fullName.toLowerCase()))
    ) {
      return {
        text: formatSchemeResponse(scheme),
        schemeKey: key,
        topic: 'scheme',
      };
    }
  }

  for (const [key, dept] of Object.entries(DEPARTMENTS)) {
    if (msg.includes(key)) {
      return {
        text: `🏛️ **${key.toUpperCase()} Department**: ${dept}`,
        schemeKey: null,
        topic: 'department',
      };
    }
  }

  for (const [key, answer] of Object.entries(FAQS)) {
    if (msg.includes(key)) {
      return {
        text: `📌 **${key.toUpperCase()}**:\n\n${answer}`,
        schemeKey: null,
        topic: 'faq',
      };
    }
  }

  if (msg.includes('eligibility') || msg.includes('qualify') || msg.includes('can i get')) {
    return { text: checkEligibility(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('electricity') || msg.includes('bijli') || msg.includes('power')) {
    return { text: getElectricityInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('water') || msg.includes('paani') || msg.includes('jal')) {
    return { text: getWaterInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('health') || msg.includes('insurance') || msg.includes('medical') || msg.includes('ayushman')) {
    return { text: getHealthInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('farmer') || msg.includes('kisan') || msg.includes('agriculture')) {
    return { text: getFarmerInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('student') || msg.includes('scholarship') || msg.includes('education')) {
    return { text: getEducationInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('business') || msg.includes('loan') || msg.includes('startup') || msg.includes('mudra')) {
    return { text: getBusinessInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('pension') || msg.includes('old age') || msg.includes('senior')) {
    return { text: getPensionInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('women') || msg.includes('mahila') || msg.includes('female')) {
    return { text: getWomenInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('house') || msg.includes('home') || msg.includes('housing') || msg.includes('awas')) {
    return { text: getHousingInfo(ctx), schemeKey: null, topic: 'intent' };
  }
  if (msg.includes('solar') || msg.includes('energy')) {
    return { text: getSolarInfo(), schemeKey: null, topic: 'intent' };
  }

  return { text: getDefaultResponse(), schemeKey: null, topic: 'default' };
}

export function buildWelcomeMessage(ctx: UserChatContext): string {
  let welcome = "👋 Namaste! I'm Jan Sampark, your assistant for schemes and government services.";
  if (ctx.name) {
    welcome = `👋 Namaste ${ctx.name}! I'm Jan Sampark, your assistant for schemes and government services.`;
  }
  return `${welcome}

I can help you with:
• 📋 Government schemes (PM Kisan, Ayushman Bharat, scholarships, etc.)
• ✅ Eligibility pointers (full check on the main form)
• 📄 Documents required for applications
• 🔗 Portal links and helplines
• 🏥 Healthcare, education, business, housing, pension, women schemes

After I describe a scheme, try short follow-ups like **yes**, **documents**, **how to apply**, or **helpline**.

What would you like to know?`;
}
