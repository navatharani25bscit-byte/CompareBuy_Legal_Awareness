// CompareBuy legal resources
export const OFFICIAL_RESOURCES = {
  us: [
    {
      name: 'Federal Trade Commission (FTC) — Consumer Advice',
      org: 'Federal government',
      url: 'https://consumer.ftc.gov/',
      description: 'Official guidance on scams, warranties, credit, returns and your consumer rights.'
    },
    {
      name: 'FTC Fraud & Complaint Report',
      org: 'Federal government',
      url: 'https://reportfraud.ftc.gov/',
      description: 'File an official report about fraud, deceptive business practices or identity theft.'
    },
    {
      name: 'Consumer Financial Protection Bureau (CFPB)',
      org: 'Federal government',
      url: 'https://www.consumerfinance.gov/',
      description: 'Help with loans, credit cards, banking, debt collection and financial disputes.'
    },
    {
      name: 'U.S. Food and Drug Administration (FDA)',
      org: 'Federal government',
      url: 'https://www.fda.gov/consumers',
      description: 'Report unsafe food, drugs, medical devices and cosmetics.'
    },
    {
      name: 'Consumer Product Safety Commission (CPSC)',
      org: 'Federal government',
      url: 'https://www.cpsc.gov/',
      description: 'Report dangerous consumer products and check recall notices.'
    },
    {
      name: 'National Association of Attorneys General',
      org: 'State governments',
      url: 'https://www.naag.org/',
      description: 'Find your state attorney general to file a consumer protection complaint.'
    }
  ],
  in: [
    {
      name: 'National Consumer Helpline (NCH)',
      org: 'Ministry of Consumer Affairs',
      url: 'https://consumerhelpline.gov.in/',
      description: 'Register a consumer grievance online or by phone (1915) and track its status.'
    },
    {
      name: 'e-Jagriti Portal',
      org: 'Ministry of Consumer Affairs',
      url: 'https://e-jagriti.gov.in/',
      description: 'File a consumer dispute online before the District/State Consumer Commission.'
    },
    {
      name: 'Central Consumer Protection Authority (CCPA)',
      org: 'Government of India',
      url: 'https://ccpa.doca.gov.in/',
      description: 'Report misleading advertisements, unfair trade practices and defective goods.'
    },
    {
      name: 'Department of Consumer Affairs',
      org: 'Government of India',
      url: 'https://consumeraffairs.gov.in/',
      description: 'Consumer Protection Act information, guidelines and policy documents.'
    }
  ],
  eu: [
    {
      name: 'Your Europe — Consumer Rights',
      org: 'European Commission',
      url: 'https://europa.eu/youreurope/citizens/consumers/index_en.htm',
      description: 'Official EU rules on returns, guarantees, unfair terms and online shopping.'
    },
    {
      name: 'European Consumer Centres Network (ECC-Net)',
      org: 'European Commission',
      url: 'https://www.eccnet.eu/',
      description: 'Free help for cross-border consumer disputes within the EU.'
    },
    {
      name: 'Consumer Protection Policy',
      org: 'European Commission',
      url: 'https://commission.europa.eu/strategy-and-policy/policies/consumers/consumer-protection-policy_en',
      description: 'EU consumer law framework, directives and enforcement updates.'
    },
    {
      name: 'EU Online Dispute Resolution (ODR)',
      org: 'European Commission',
      url: 'https://ec.europa.eu/consumers/odr/',
      description: 'Submit consumer complaints against traders and seek alternative dispute resolution.'
    }
  ],
  uk: [
    {
      name: 'Citizens Advice',
      org: 'Official advice service',
      url: 'https://www.citizensadvice.org.uk/consumer/',
      description: 'Step-by-step guidance on faulty goods, refunds, warranties and disputes.'
    },
    {
      name: 'Trading Standards',
      org: 'Government (GOV.UK)',
      url: 'https://www.gov.uk/find-local-trading-standards-office',
      description: 'Report unfair trading, unsafe products and misleading sales practices.'
    },
    {
      name: 'Financial Conduct Authority (FCA)',
      org: 'Regulator',
      url: 'https://www.fca.org.uk/consumers',
      description: 'Complain about financial firms and check regulatory protections.'
    },
    {
      name: 'GOV.UK — Consumer Rights Act',
      org: 'Government (GOV.UK)',
      url: 'https://www.gov.uk/consumer-protection-rights',
      description: 'Summary of your statutory rights when buying goods and services.'
    }
  ],
  global: [
    {
      name: 'UN Guidelines for Consumer Protection',
      org: 'United Nations (UNCTAD)',
      url: 'https://unctad.org/',
      description: 'International reference framework for consumer protection and fair trade.'
    },
    {
      name: 'International Consumer Protection and Enforcement Network (ICPEN)',
      org: 'International network',
      url: 'https://www.icpen.org/',
      description: 'Country-by-country consumer protection agencies and cross-border cooperation.'
    },
    {
      name: 'OECD Consumer Policy',
      org: 'OECD',
      url: 'https://www.oecd.org/en/topics/consumer-policy.html',
      description: 'International consumer policy guidance, product safety and dispute resolution.'
    }
  ]
};

export const JURISDICTION_LAWS = {
  us: [
    { name: 'Magnuson-Moss Warranty Act', detail: 'Governs written warranties on consumer products and prohibits deceptive warranty terms.' },
    { name: 'FTC Act (Section 5)', detail: 'Prohibits unfair or deceptive acts and practices in commerce, including false advertising.' },
    { name: 'Fair Credit Billing Act', detail: 'Provides a process to dispute billing errors and certain charges on credit cards.' },
    { name: 'State Consumer Protection Laws', detail: 'State-level UDAP statutes often provide remedies such as refunds and damages.' }
  ],
  in: [
    { name: 'Consumer Protection Act, 2019', detail: 'Provides rights to safety, information, choice, redress and establishes CCPA and consumer commissions.' },
    { name: 'Consumer Protection (E-Commerce) Rules, 2020', detail: 'Requires transparent pricing, disclosure of seller details and grievance redressal.' },
    { name: 'Consumer Protection (Direct Selling) Rules', detail: 'Regulates direct selling and prohibits unfair pyramid or misleading schemes.' },
    { name: 'Legal Metrology Act, 2009', detail: 'Mandates accurate weight, measure and MRP labelling on packaged goods.' }
  ],
  eu: [
    { name: 'Consumer Rights Directive (2011/83/EU)', detail: 'Covers pre-contractual information, 14-day withdrawal and delivery obligations.' },
    { name: 'Consumer Sales and Guarantees Directive', detail: 'Minimum 2-year legal guarantee for defective goods and right to repair or replacement.' },
    { name: 'Unfair Contract Terms Directive', detail: 'Makes unfair standard contract clauses non-binding on consumers.' },
    { name: 'Unfair Commercial Practices Directive', detail: 'Prohibits misleading advertising, hidden costs and aggressive sales tactics.' }
  ],
  uk: [
    { name: 'Consumer Rights Act 2015', detail: 'Goods must be of satisfactory quality, fit for purpose and as described; 30-day short-term right to reject.' },
    { name: 'Consumer Contracts Regulations 2013', detail: 'Covers online, phone and mail-order purchases including 14-day cancellation rights.' },
    { name: 'Consumer Protection from Unfair Trading Regulations', detail: 'Bans misleading actions, omissions and aggressive commercial practices.' }
  ],
  global: [
    { name: 'UN Guidelines for Consumer Protection', detail: 'Sets out core principles for protecting consumers from hazardous goods and unfair practices.' },
    { name: 'OECD Consumer Policy Toolkit', detail: 'International guidance on disclosure, redress, enforcement and consumer education.' },
    { name: 'National Consumer Protection Laws', detail: 'Every country has its own statutory rights; check your national regulator for specifics.' }
  ]
};

export const RIGHTS_TOPICS = [
  {
    id: 'safety',
    title: 'Right to Safety',
    icon: 'ShieldCheck',
    summary: 'Products and services must not endanger health or safety when used as intended.',
    details: [
      'Check safety certifications, recalls and age/usage warnings before buying.',
      'Keep receipts and packaging — they are essential evidence if a product is recalled or defective.',
      'Report unsafe goods to the relevant product safety regulator in your jurisdiction.'
    ]
  },
  {
    id: 'information',
    title: 'Right to be Informed',
    icon: 'Info',
    summary: 'You are entitled to accurate, complete information about price, quality, quantity and terms.',
    details: [
      'Compare the true price per kilogram, litre or unit — not just the headline pack price.',
      'Watch for hidden fees, forced add-ons, subscription auto-renewals and misleading MRP discounts.',
      'Packaged goods should clearly display net quantity, ingredients, expiry date and manufacturer details.'
    ]
  },
  {
    id: 'choice',
    title: 'Right to Choose',
    icon: 'Layers',
    summary: 'You can select from competing products at fair prices without unfair tie-in sales.',
    details: [
      'Sellers should not force you to buy unrelated products or services to get an item.',
      'Compare at least three options using total landed cost, warranty and return terms.',
      'Be alert to dark patterns such as pre-ticked boxes, fake countdowns or hidden opt-outs.'
    ]
  },
  {
    id: 'heard',
    title: 'Right to be Heard',
    icon: 'Megaphone',
    summary: 'Your complaint must be taken seriously and addressed through an accessible process.',
    details: [
      'Document the problem with photos, order numbers, dates and written communication.',
      'Escalate from the seller to the regulator or an independent dispute body if unresolved.',
      'Submit complaints to official portals so patterns of misconduct can be investigated.'
    ]
  },
  {
    id: 'redress',
    title: 'Right to Redress',
    icon: 'Scale',
    summary: 'You are entitled to a fair remedy such as repair, replacement or refund for defective goods.',
    details: [
      'Statutory guarantees usually apply even when a seller offers a shorter store warranty.',
      'Keep proof of purchase; digital invoices and bank statements usually count as valid evidence.',
      'Know your jurisdiction’s deadlines for returns, chargebacks and formal dispute filings.'
    ]
  },
  {
    id: 'education',
    title: 'Right to Consumer Education',
    icon: 'GraduationCap',
    summary: 'Access to practical knowledge helps you make informed and confident purchasing decisions.',
    details: [
      'Understand the difference between a guarantee (seller promise) and a statutory warranty (law).',
      'Learn how interest-free instalments, BNPL plans and extended warranties really work.',
      'Use official consumer websites and this app’s guides to stay updated on your rights.'
    ]
  }
];

export const BUYING_CHECKLIST = [
  'Compare total cost including tax, shipping and fees',
  'Compare price per kg / litre / unit across pack sizes',
  'Check return, refund and cancellation terms in writing',
  'Verify warranty period and authorised service centres',
  'Read recent independent reviews and recall notices',
  'Check seller identity, ratings and secure payment options',
  'Save the invoice, order confirmation and product photos'
];

export const RIGHTS_QUIZ = [
  {
    id: 'q1',
    question: 'A store advertises "50% off" but the original price was never charged. Which right is most directly violated?',
    options: ['Right to Safety', 'Right to be Informed', 'Right to Choice', 'Right to Education'],
    answer: 1,
    explanation: 'Misleading price comparisons deny consumers accurate information needed to make a fair purchase decision.'
  },
  {
    id: 'q2',
    question: 'A 500 g pack costs $4.00 and a 1 kg pack of the same product costs $7.20. Which is the better value?',
    options: ['The 500 g pack', 'The 1 kg pack', 'Both are equal', 'Cannot be determined'],
    answer: 1,
    explanation: 'The 500 g pack is $8.00/kg while the 1 kg pack is $7.20/kg, saving $0.80 per kilogram.'
  },
  {
    id: 'q3',
    question: 'A product breaks after two months. The seller says "no refunds, store warranty expired". What is generally true?',
    options: [
      'The seller’s policy always overrides the law',
      'Statutory consumer rights may still entitle you to repair, replacement or refund',
      'You must pay for a new product',
      'Nothing can be done once the receipt is lost'
    ],
    answer: 1,
    explanation: 'Statutory rights usually cannot be removed by a store policy; bank or card statements can also serve as proof of purchase.'
  },
  {
    id: 'q4',
    question: 'What should you do FIRST when a purchased item arrives damaged?',
    options: [
      'Throw away the packaging',
      'Post a public complaint only',
      'Document the damage with photos and contact the seller in writing',
      'Immediately file a court case'
    ],
    answer: 2,
    explanation: 'Evidence (photos, packaging, invoice) and a written record to the seller form the basis of any later escalation.'
  }
];
