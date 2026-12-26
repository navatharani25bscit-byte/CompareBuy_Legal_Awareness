// CompareBuy complaint data
export const ESCALATION_STEPS = [
  {
    id: 'evidence',
    step: 1,
    title: 'Collect your evidence',
    icon: 'FolderCheck',
    timeframe: 'Immediately',
    description: 'Preserve everything that proves the purchase and the problem before contacting anyone.',
    actions: [
      'Save the invoice, receipt, order confirmation and payment record',
      'Photograph the product, packaging, defect and any price tags or labels',
      'Save screenshots of the product listing, advertisement and return policy',
      'Keep a dated log of every call, chat and email with the seller'
    ]
  },
  {
    id: 'seller',
    step: 2,
    title: 'Contact the seller in writing',
    icon: 'MessageSquare',
    timeframe: 'Within 7 days',
    description: 'State the facts clearly, attach evidence and specify the remedy you want and a reasonable deadline.',
    actions: [
      'Use the seller’s official support email or complaint portal',
      'Reference the order number, date, product and exact issue',
      'Ask for a repair, replacement or full refund as applicable',
      'Give a clear response deadline (for example, 7–14 days)'
    ]
  },
  {
    id: 'formal',
    step: 3,
    title: 'Send a formal notice or escalate',
    icon: 'FileWarning',
    timeframe: 'After 7–14 days',
    description: 'If the seller ignores or refuses a valid claim, escalate through their grievance officer or a formal written notice.',
    actions: [
      'Use the template below to send a formal complaint letter',
      'Ask for the name of the grievance officer and a written decision',
      'Check whether your card issuer or payment provider offers a chargeback or dispute',
      'Keep copies of all correspondence and delivery confirmations'
    ]
  },
  {
    id: 'regulator',
    step: 4,
    title: 'File with an official consumer body',
    icon: 'Landmark',
    timeframe: 'Within statutory limits',
    description: 'Submit your documented case to the relevant regulator, ombudsman or consumer commission.',
    actions: [
      'Choose the correct official portal for your jurisdiction below',
      'Upload your evidence bundle and a concise timeline of events',
      'Record the acknowledgement or reference number for tracking',
      'Respond promptly to any requests for additional information'
    ]
  },
  {
    id: 'resolution',
    step: 5,
    title: 'Seek formal dispute resolution',
    icon: 'Gavel',
    timeframe: 'As required',
    description: 'If the regulator cannot resolve it, consider mediation, small claims or a consumer tribunal.',
    actions: [
      'Check eligibility and filing fees for your local consumer forum or small claims court',
      'Prepare a one-page chronology with your claim amount and supporting documents',
      'Use free legal aid or consumer advice services where available',
      'Track all deadlines carefully — limitation periods vary by jurisdiction'
    ]
  }
];

export const EVIDENCE_CHECKLIST = [
  'Receipt / invoice / order confirmation',
  'Payment proof (card statement, bank transfer, UPI receipt)',
  'Photos of the product and defect',
  'Photos of packaging and labels',
  'Screenshot of the listing or advertisement',
  'Screenshot of return, refund and warranty policy',
  'Dated log of calls, chats and emails',
  'Copy of written complaint sent to the seller'
];

export const COMPLAINT_STATUSES = [
  { id: 'draft', label: 'Draft', color: '#64748b' },
  { id: 'submitted', label: 'Submitted', color: '#2563eb' },
  { id: 'in_progress', label: 'In progress', color: '#d97706' },
  { id: 'resolved', label: 'Resolved', color: '#16a34a' },
  { id: 'escalated', label: 'Escalated', color: '#dc2626' }
];
