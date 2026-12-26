import { useState } from 'react';
import {
  Mail, Send, AlertCircle, CheckCircle2, ExternalLink, ShieldCheck,
  MessageSquare, ChevronDown, Lock
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import OfficialLinkCard from '../components/ui/OfficialLinkCard.jsx';
import { Field, Input, Select, Textarea } from '../components/ui/Field.jsx';
import { useApp } from '../context/AppContext.jsx';
import { JURISDICTIONS } from '../data/constants.js';
import { OFFICIAL_RESOURCES } from '../data/legalResources.js';

const EMPTY = { name: '', email: '', subject: 'General question', message: '' };

const FAQS = [
  {
    q: 'Where is my contact message sent?',
    a: 'Because CompareBuy runs entirely in your browser, messages are saved locally on this device for your records. For an official complaint or report, use the verified government portals listed on this page.'
  },
  {
    q: 'How do I change my consumer region?',
    a: 'Open Profile → Consumer jurisdiction, or change it in Legal Awareness. Rights guides, checklists and official portal links update automatically.'
  },
  {
    q: 'Is CompareBuy a legal service?',
    a: 'No. It provides educational consumer-awareness information, calculations and organizational tools, and is not a substitute for qualified legal advice.'
  }
];

export default function ContactPage() {
  const { profile, messages, addContactMessage, navigate } = useApp();
  const [form, setForm] = useState(() => ({ ...EMPTY, name: profile.name === 'Consumer' ? '' : profile.name, email: profile.email || '' }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const resources = OFFICIAL_RESOURCES[profile.jurisdiction] || OFFICIAL_RESOURCES.global;

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
    if (status) setStatus(null);
  };

  const validate = (values) => {
    const found = {};
    if (!String(values.name || '').trim()) found.name = 'Please enter your name.';
    if (!String(values.email || '').trim()) found.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) found.email = 'Enter a valid email address.';
    if (!String(values.subject || '').trim()) found.subject = 'Please choose or enter a subject.';
    if (!String(values.message || '').trim()) found.message = 'Please write your message.';
    else if (values.message.trim().length < 10) found.message = 'Message must be at least 10 characters.';
    return found;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus({ type: 'error', message: 'Please correct the highlighted fields before sending.' });
      return;
    }
    const saved = addContactMessage(form);
    setStatus({
      type: 'success',
      message: `Your message was saved locally with reference ${saved.id.slice(-8).toUpperCase()}. For an official complaint, use the portals below.`
    });
    setForm((current) => ({ ...EMPTY, name: current.name, email: current.email }));
  };

  return (
    <div className="page-stack contact-page">
      <div className="contact-hero">
        <div>
          <span className="contact-eyebrow"><Mail size={14} /> Get in touch</span>
          <h2>Contact &amp; official help</h2>
          <p>Save a note about your experience, or go straight to verified consumer authorities in {jurisdiction.label}.</p>
        </div>
        <div className="contact-stat">
          <MessageSquare size={20} />
          <div><strong>{messages.length}</strong><span>Local notes saved</span></div>
        </div>
      </div>

      <div className="contact-layout">
        <Card>
          <CardHeader title="Send us a message" subtitle="Saved privately in your browser" icon={Send} />
          {status ? (
            <div className={`alert alert-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
              {status.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
              <div>
                <strong>{status.type === 'success' ? 'Message saved' : 'Message not saved'}</strong>
                <p>{status.message}</p>
              </div>
            </div>
          ) : null}
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <Field label="Your name" htmlFor="contact-name" error={errors.name} required>
                <Input id="contact-name" value={form.name} onChange={(e) => setField('name', e.target.value)} error={errors.name} placeholder="Alex Morgan" />
              </Field>
              <Field label="Email address" htmlFor="contact-email" error={errors.email} required>
                <Input id="contact-email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} error={errors.email} placeholder="alex@example.com" />
              </Field>
              <Field label="Subject" htmlFor="contact-subject" error={errors.subject} required className="span-2">
                <Select id="contact-subject" value={form.subject} onChange={(e) => setField('subject', e.target.value)} error={errors.subject}>
                  <option value="General question">General question</option>
                  <option value="Feature suggestion">Feature suggestion</option>
                  <option value="Calculation question">Calculation question</option>
                  <option value="Report a broken link">Report a broken link</option>
                  <option value="Complaint help">Complaint help</option>
                </Select>
              </Field>
              <Field label="Message" htmlFor="contact-message" error={errors.message} required className="span-2">
                <Textarea id="contact-message" rows="5" value={form.message} onChange={(e) => setField('message', e.target.value)} error={errors.message} placeholder="Tell us how we can help..." />
              </Field>
            </div>
            <div className="form-actions">
              <Button type="submit" icon={Send}>Save message</Button>
              <span className="contact-note"><Lock size={13} /> Stored locally — not emailed to a server</span>
            </div>
          </form>
        </Card>

        <div className="contact-side">
          <Card>
            <CardHeader title={`Official portals · ${jurisdiction.short}`} subtitle="Verified links for complaints and advice" icon={ShieldCheck} />
            <div className="contact-resource-list">
              {resources.map((resource) => <OfficialLinkCard key={resource.url} resource={resource} />)}
            </div>
            <div className="settings-links">
              <Button variant="ghost" size="sm" iconRight={ExternalLink} onClick={() => navigate('complaints')}>
                Open complaint guidance
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('legal')}>
                Change region in Legal Awareness
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Frequently asked questions" subtitle="Quick answers" icon={Mail} />
            <div className="faq-list">
              {FAQS.map((item, index) => (
                <div className={`faq-item ${openFaq === index ? 'faq-item-open' : ''}`.trim()} key={item.q}>
                  <button type="button" className="faq-question" onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}>
                    <span>{item.q}</span>
                    <ChevronDown size={17} />
                  </button>
                  {openFaq === index ? <p className="faq-answer">{item.a}</p> : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
