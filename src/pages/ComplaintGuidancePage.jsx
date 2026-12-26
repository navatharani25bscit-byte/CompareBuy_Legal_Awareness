import { useMemo, useState } from 'react';
import {
  MessageSquareWarning, FileText, Copy, Download, CheckCircle2,
  Plus, Trash2, AlertTriangle, ExternalLink, RotateCcw,
  ChevronDown, Gavel, FileWarning, MessageSquare, FolderCheck, Landmark
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import OfficialLinkCard from '../components/ui/OfficialLinkCard.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  ESCALATION_STEPS, EVIDENCE_CHECKLIST, COMPLAINT_STATUSES
} from '../data/complaintData.js';
import { JURISDICTIONS } from '../data/constants.js';
import { OFFICIAL_RESOURCES } from '../data/legalResources.js';
import { formatDate, todayISO } from '../utils/format.js';
import { copyToClipboard, exportTextFile } from '../utils/export.js';

const STEP_ICONS = {
  FolderCheck, MessageSquare, FileWarning, Landmark, Gavel
};

function letterFormDefaults(profile) {
  return {
    yourName: profile.name || '',
    yourEmail: profile.email || '',
    seller: '',
    product: '',
    purchaseDate: '',
    orderRef: '',
    issue: '',
    resolution: 'a full refund',
    deadlineDays: '14'
  };
}

function buildLetter(form, jurisdictionLabel) {
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return [
    `Date: ${date}`,
    '',
    `To: Customer Grievance Officer / Management`,
    `${form.seller || '[Seller / Merchant Name]'}`,
    '',
    `Subject: Formal complaint regarding ${form.product || '[Product / Service]'}`,
    '',
    `Dear Sir / Madam,`,
    '',
    `I, ${form.yourName || '[Your Name]'}${form.yourEmail ? ` (${form.yourEmail})` : ''}, am writing to formally complain about a purchase made on ${form.purchaseDate || '[Purchase Date]'}${form.orderRef ? ` under order/reference ${form.orderRef}` : ''}.`,
    '',
    `Product / service: ${form.product || '[Product / Service]'}`,
    `Merchant: ${form.seller || '[Seller / Merchant Name]'}`,
    `Issue: ${form.issue || '[Describe the problem clearly]'}`,
    '',
    `The product did not meet the expected standard of quality, description, or the terms agreed at the time of purchase. I have attached copies of my invoice, payment proof, photographs and any relevant correspondence as supporting evidence.`,
    '',
    `Under applicable consumer protection principles in ${jurisdictionLabel}, I request ${form.resolution || 'a suitable remedy'} within ${form.deadlineDays || '14'} days of receiving this letter.`,
    '',
    `If the matter is not resolved within this period, I will escalate the complaint to the appropriate official consumer protection authority and seek further remedies available to me, including dispute resolution or formal proceedings.`,
    '',
    `Please acknowledge receipt and provide a written response with a named contact person.`,
    '',
    `Sincerely,`,
    form.yourName || '[Your Name]'
  ].join('\n');
}

export default function ComplaintGuidancePage() {
  const {
    profile, evidence, toggleChecklist, setEvidence, complaints,
    addComplaint, updateComplaint, deleteComplaint, analytics, navigate, notify
  } = useApp();
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const resources = OFFICIAL_RESOURCES[profile.jurisdiction] || OFFICIAL_RESOURCES.global;

  const [openStep, setOpenStep] = useState('evidence');
  const [letter, setLetter] = useState(() => letterFormDefaults(profile));
  const [letterErrors, setLetterErrors] = useState({});
  const [letterPreview, setLetterPreview] = useState('');
  const [caseForm, setCaseForm] = useState({ subject: '', channel: '', reference: '', status: 'submitted', date: todayISO(), notes: '' });
  const [caseErrors, setCaseErrors] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);

  const evidenceDone = evidence.filter(Boolean).length;
  const letterText = useMemo(() => buildLetter(letter, jurisdiction.label), [letter, jurisdiction.label]);

  const setLetterField = (key, value) => {
    setLetter((current) => ({ ...current, [key]: value }));
    if (letterErrors[key]) setLetterErrors((c) => ({ ...c, [key]: undefined }));
  };

  const generateLetter = () => {
    const errors = {};
    if (!letter.yourName.trim()) errors.yourName = 'Enter your name.';
    if (!letter.seller.trim()) errors.seller = 'Enter the seller name.';
    if (!letter.product.trim()) errors.product = 'Enter the product name.';
    if (!letter.issue.trim()) errors.issue = 'Describe the issue.';
    setLetterErrors(errors);
    if (Object.keys(errors).length > 0) {
      notify('Complete the required fields to generate your letter.', 'error');
      return;
    }
    setLetterPreview(letterText);
    notify('Complaint letter generated.');
  };

  const prefillFromPurchase = (purchase) => {
    setLetter((current) => ({
      ...current,
      seller: purchase.merchant,
      product: `${purchase.productName}${purchase.brand ? ` (${purchase.brand})` : ''}`,
      purchaseDate: purchase.purchaseDate,
      issue: purchase.issueType || `Problem with ${purchase.productName}. ${purchase.notes || ''}`.trim()
    }));
    setLetterPreview('');
    notify('Letter fields filled from your flagged purchase.');
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const setCaseField = (key, value) => {
    setCaseForm((current) => ({ ...current, [key]: value }));
    if (caseErrors[key]) setCaseErrors((c) => ({ ...c, [key]: undefined }));
  };

  const saveCase = (event) => {
    event.preventDefault();
    const errors = {};
    if (!caseForm.subject.trim()) errors.subject = 'Enter a case title.';
    if (!caseForm.channel.trim()) errors.channel = 'Enter the channel used.';
    setCaseErrors(errors);
    if (Object.keys(errors).length > 0) return;
    addComplaint({ ...caseForm, subject: caseForm.subject.trim(), channel: caseForm.channel.trim(), notes: caseForm.notes.trim() });
    setCaseForm({ subject: '', channel: '', reference: '', status: 'submitted', date: todayISO(), notes: '' });
  };

  return (
    <div className="page-stack">
      <div className="legal-hero">
        <div>
          <span className="hero-eyebrow"><MessageSquareWarning size={14} /> Clear path to resolution</span>
          <h2>Complaint guidance & case tracker</h2>
          <p>Collect evidence, write a formal complaint, escalate through official channels and track every case in one place.</p>
        </div>
        <div className="jurisdiction-picker">
          <label>Official channels shown for</label>
          <strong className="jurisdiction-display">{jurisdiction.label}</strong>
          <button type="button" className="inline-link" onClick={() => navigate('legal')}>Change region in Legal Awareness →</button>
        </div>
      </div>

      <div className="complaint-layout">
        <Card>
          <CardHeader title="Step-by-step escalation" subtitle="Follow the order for the strongest case" icon={MessageSquareWarning} />
          <div className="steps-list">
            {ESCALATION_STEPS.map((step) => {
              const Icon = STEP_ICONS[step.icon] || FileText;
              const open = openStep === step.id;
              return (
                <div className={`step-item ${open ? 'step-item-open' : ''}`.trim()} key={step.id}>
                  <button type="button" className="step-toggle" onClick={() => setOpenStep(open ? '' : step.id)} aria-expanded={open}>
                    <span className="step-number">{step.step}</span>
                    <span className="step-icon"><Icon size={17} /></span>
                    <span className="step-heading">
                      <strong>{step.title}</strong>
                      <small>{step.timeframe}</small>
                    </span>
                    <ChevronDown size={17} className={`right-chevron ${open ? 'rotated' : ''}`.trim()} />
                  </button>
                  {open ? (
                    <div className="step-content">
                      <p>{step.description}</p>
                      <ul>{step.actions.map((action, i) => <li key={i}>{action}</li>)}</ul>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Evidence checklist"
            subtitle={`${evidenceDone} of ${EVIDENCE_CHECKLIST.length} documents ready`}
            icon={FolderCheck}
            action={evidenceDone > 0 ? (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setEvidence(EVIDENCE_CHECKLIST.map(() => false))}>Reset</Button>
            ) : null}
          />
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(evidenceDone / EVIDENCE_CHECKLIST.length) * 100}%` }} />
          </div>
          <ul className="checklist">
            {EVIDENCE_CHECKLIST.map((item, index) => (
              <li key={item}>
                <label className="checklist-item">
                  <input type="checkbox" checked={evidence[index] || false} onChange={() => toggleChecklist(setEvidence, index)} />
                  <span className={evidence[index] ? 'checklist-done' : ''}>{item}</span>
                </label>
              </li>
            ))}
          </ul>
          {evidenceDone === EVIDENCE_CHECKLIST.length ? (
            <div className="checklist-complete"><CheckCircle2 size={17} /> Your evidence bundle is complete.</div>
          ) : null}
        </Card>
      </div>

      {analytics.issues.length > 0 ? (
        <Card>
          <CardHeader title="Flagged purchases" subtitle="Pre-fill your complaint letter with a recorded issue" icon={AlertTriangle} />
          <div className="flagged-list">
            {analytics.issues.map((p) => (
              <div className="flagged-item" key={p.id}>
                <div>
                  <strong>{p.productName}</strong>
                  <span>{p.merchant} · {formatDate(p.purchaseDate)} · <Badge tone="danger">{p.issueType || 'Issue reported'}</Badge></span>
                </div>
                <Button variant="secondary" size="sm" icon={FileText} onClick={() => prefillFromPurchase(p)}>Use in letter</Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card>
        <CardHeader title="Formal complaint letter generator" subtitle="Fill in the details, then copy or download your letter" icon={FileText} />
        <div className="letter-layout">
          <div className="letter-form">
            <div className="form-grid">
              <Field label="Your name" htmlFor="letter-name" error={letterErrors.yourName} required>
                <Input id="letter-name" value={letter.yourName} onChange={(e) => setLetterField('yourName', e.target.value)} error={letterErrors.yourName} />
              </Field>
              <Field label="Your email" htmlFor="letter-email">
                <Input id="letter-email" type="email" value={letter.yourEmail} onChange={(e) => setLetterField('yourEmail', e.target.value)} />
              </Field>
              <Field label="Seller / merchant" htmlFor="letter-seller" error={letterErrors.seller} required>
                <Input id="letter-seller" placeholder="Store or company name" value={letter.seller} onChange={(e) => setLetterField('seller', e.target.value)} error={letterErrors.seller} />
              </Field>
              <Field label="Purchase date" htmlFor="letter-date">
                <Input id="letter-date" type="date" value={letter.purchaseDate} onChange={(e) => setLetterField('purchaseDate', e.target.value)} />
              </Field>
              <Field label="Product / service" htmlFor="letter-product" error={letterErrors.product} required className="span-2">
                <Input id="letter-product" placeholder="Product name, model or order details" value={letter.product} onChange={(e) => setLetterField('product', e.target.value)} error={letterErrors.product} />
              </Field>
              <Field label="Order / reference number" htmlFor="letter-ref">
                <Input id="letter-ref" value={letter.orderRef} onChange={(e) => setLetterField('orderRef', e.target.value)} />
              </Field>
              <Field label="Requested remedy" htmlFor="letter-resolution">
                <Select id="letter-resolution" value={letter.resolution} onChange={(e) => setLetterField('resolution', e.target.value)}>
                  <option value="a full refund">Full refund</option>
                  <option value="a replacement">Replacement</option>
                  <option value="a repair at no cost">Free repair</option>
                  <option value="a price adjustment">Price adjustment</option>
                  <option value="written clarification of the warranty terms">Written warranty clarification</option>
                </Select>
              </Field>
              <Field label="Response deadline (days)" htmlFor="letter-deadline">
                <Input id="letter-deadline" type="number" min="1" max="90" value={letter.deadlineDays} onChange={(e) => setLetterField('deadlineDays', e.target.value)} />
              </Field>
              <Field label="Describe the issue" htmlFor="letter-issue" error={letterErrors.issue} required className="span-2">
                <Textarea id="letter-issue" rows={3} placeholder="What happened, when, and what evidence you have..." value={letter.issue} onChange={(e) => setLetterField('issue', e.target.value)} error={letterErrors.issue} />
              </Field>
            </div>
            <div className="form-actions">
              <Button variant="primary" icon={FileText} onClick={generateLetter}>Generate letter</Button>
              {letterPreview ? (
                <>
                  <Button variant="secondary" icon={Copy} onClick={async () => {
                    const ok = await copyToClipboard(letterPreview);
                    notify(ok ? 'Letter copied to clipboard.' : 'Could not copy automatically.', ok ? 'success' : 'warning');
                  }}>Copy</Button>
                  <Button variant="secondary" icon={Download} onClick={() => {
                    exportTextFile(letterPreview, 'comparebuy-complaint-letter.txt');
                    notify('Letter downloaded as .txt');
                  }}>Download .txt</Button>
                </>
              ) : null}
            </div>
          </div>
          <div className="letter-preview">
            <div className="letter-preview-head"><strong>Letter preview</strong><span>Editable via the form</span></div>
            <pre>{letterPreview || letterText}</pre>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title={`Official complaint & escalation portals · ${jurisdiction.label}`}
          subtitle="Always use official government or recognised consumer bodies"
          icon={Landmark}
        />
        <div className="resource-grid">
          {resources.map((resource) => <OfficialLinkCard key={resource.url} resource={resource} />)}
        </div>
        <div className="portal-note">
          <ExternalLink size={15} />
          <span>External links open in a new tab on official domains. Never share OTPs, passwords or full card details on complaint forms.</span>
        </div>
      </Card>

      <div className="complaint-tracker-grid">
        <Card>
          <CardHeader title="Track a complaint case" subtitle="Save reference numbers, channels and status locally" icon={Plus} />
          <form onSubmit={saveCase} noValidate>
            <div className="form-grid">
              <Field label="Case title" htmlFor="case-subject" error={caseErrors.subject} required className="span-2">
                <Input id="case-subject" placeholder="e.g. Faulty headphones refund" value={caseForm.subject} onChange={(e) => setCaseField('subject', e.target.value)} error={caseErrors.subject} />
              </Field>
              <Field label="Channel" htmlFor="case-channel" error={caseErrors.channel} required>
                <Input id="case-channel" placeholder="e.g. Seller support / NCH" value={caseForm.channel} onChange={(e) => setCaseField('channel', e.target.value)} error={caseErrors.channel} />
              </Field>
              <Field label="Reference number" htmlFor="case-ref">
                <Input id="case-ref" placeholder="Ticket or case ID" value={caseForm.reference} onChange={(e) => setCaseField('reference', e.target.value)} />
              </Field>
              <Field label="Date filed" htmlFor="case-date">
                <Input id="case-date" type="date" value={caseForm.date} onChange={(e) => setCaseField('date', e.target.value)} />
              </Field>
              <Field label="Status" htmlFor="case-status">
                <Select id="case-status" value={caseForm.status} onChange={(e) => setCaseField('status', e.target.value)}>
                  {COMPLAINT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </Select>
              </Field>
              <Field label="Notes" htmlFor="case-notes" className="span-2">
                <Textarea id="case-notes" rows={2} placeholder="Next follow-up date, response summary..." value={caseForm.notes} onChange={(e) => setCaseField('notes', e.target.value)} />
              </Field>
            </div>
            <div className="form-actions"><Button type="submit" variant="primary" icon={Plus}>Save case</Button></div>
          </form>
        </Card>

        <Card>
          <CardHeader title="Saved cases" subtitle={`${complaints.length} case${complaints.length === 1 ? '' : 's'} tracked`} icon={Gavel} />
          {complaints.length === 0 ? (
            <EmptyState
              icon={Gavel}
              title="No complaint cases yet"
              description="Save a case here to keep reference numbers and follow-up status organised."
            />
          ) : (
            <div className="case-list">
              {complaints.map((c) => {
                const status = COMPLAINT_STATUSES.find((s) => s.id === c.status) || COMPLAINT_STATUSES[0];
                return (
                  <div className="case-item" key={c.id}>
                    <div className="case-item-head">
                      <div>
                        <strong>{c.subject}</strong>
                        <span>{c.channel}{c.reference ? ` · Ref: ${c.reference}` : ''}</span>
                        <span className="case-date">Filed {formatDate(c.date)}</span>
                      </div>
                      <button type="button" className="icon-btn icon-btn-danger" title="Delete case" aria-label={`Delete ${c.subject}`} onClick={() => setPendingDelete(c)}><Trash2 size={15} /></button>
                    </div>
                    {c.notes ? <p className="case-notes">{c.notes}</p> : null}
                    <div className="case-item-footer">
                      <Badge tone={status.id === 'resolved' ? 'success' : status.id === 'escalated' ? 'danger' : status.id === 'in_progress' ? 'warning' : 'info'} dot>
                        {status.label}
                      </Badge>
                      <label className="case-status-select">
                        Update:
                        <select className="input select" value={c.status} onChange={(e) => updateComplaint(c.id, { status: e.target.value })}>
                          {COMPLAINT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => { if (pendingDelete) deleteComplaint(pendingDelete.id); }}
        title="Delete complaint case?"
        message={`"${pendingDelete?.subject || ''}" will be removed from your local case tracker.`}
        confirmLabel="Delete case"
        danger
      />
    </div>
  );
}
