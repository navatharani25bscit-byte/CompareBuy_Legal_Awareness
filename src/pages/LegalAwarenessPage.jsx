import { useState } from 'react';
import {
  ShieldCheck, ChevronDown, BookOpenCheck, ClipboardCheck,
  GraduationCap, ExternalLink, Scale, RotateCcw, CheckCircle2, Info,
  Layers, Megaphone
} from 'lucide-react';

const RIGHT_ICONS = { ShieldCheck, Info, Layers, Megaphone, Scale, GraduationCap };

import { Card, CardHeader } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import OfficialLinkCard from '../components/ui/OfficialLinkCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  RIGHTS_TOPICS, BUYING_CHECKLIST, RIGHTS_QUIZ,
  JURISDICTION_LAWS, OFFICIAL_RESOURCES
} from '../data/legalResources.js';
import { JURISDICTIONS } from '../data/constants.js';

export default function LegalAwarenessPage() {
  const { profile, updateProfile, checklist, toggleChecklist, setChecklist } = useApp();
  const jurisdiction = JURISDICTIONS.find((j) => j.id === profile.jurisdiction) || JURISDICTIONS[0];
  const [expanded, setExpanded] = useState('safety');
  const [answers, setAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const laws = JURISDICTION_LAWS[profile.jurisdiction] || JURISDICTION_LAWS.global;
  const resources = OFFICIAL_RESOURCES[profile.jurisdiction] || OFFICIAL_RESOURCES.global;
  const checkedCount = checklist.filter(Boolean).length;
  const score = RIGHTS_QUIZ.filter((q) => answers[q.id] === q.answer).length;

  return (
    <div className="page-stack">
      <div className="legal-hero">
        <div>
          <span className="hero-eyebrow"><ShieldCheck size={14} /> Know before you buy</span>
          <h2>Your consumer rights, made practical</h2>
          <p>Understand the protections that apply where you live, use the buying checklist, and test your knowledge.</p>
        </div>
        <div className="jurisdiction-picker">
          <label htmlFor="jurisdiction-select">Your region for official resources</label>
          <select
            id="jurisdiction-select"
            className="input select"
            value={profile.jurisdiction}
            onChange={(e) => updateProfile({ jurisdiction: e.target.value })}
          >
            {JURISDICTIONS.map((j) => <option key={j.id} value={j.id}>{j.label}</option>)}
          </select>
        </div>
      </div>

      <div className="disclaimer-banner">
        <Info size={17} />
        <span>Educational guidance only — not legal advice. Always check the official links below or consult a qualified professional for specific legal matters.</span>
      </div>

      <Card>
        <CardHeader title="Core consumer rights" subtitle="Select a right to read practical steps" icon={Scale} />
        <div className="rights-grid">
          {RIGHTS_TOPICS.map((topic) => {
            const Icon = RIGHT_ICONS[topic.icon] || ShieldCheck;
            const open = expanded === topic.id;
            return (
              <div key={topic.id} className={`right-card ${open ? 'right-card-open' : ''}`.trim()}>
                <button
                  type="button"
                  className="right-card-toggle"
                  onClick={() => setExpanded(open ? '' : topic.id)}
                  aria-expanded={open}
                >
                  <span className="right-icon"><Icon size={19} /></span>
                  <span className="right-title-wrap">
                    <strong>{topic.title}</strong>
                    <span>{topic.summary}</span>
                  </span>
                  <ChevronDown size={18} className={`right-chevron ${open ? 'rotated' : ''}`.trim()} />
                </button>
                {open ? (
                  <ul className="right-details">
                    {topic.details.map((detail, i) => <li key={i}>{detail}</li>)}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="legal-two-col">
        <Card>
          <CardHeader title={`Key laws · ${jurisdiction.label}`} subtitle="Statutory frameworks worth knowing" icon={BookOpenCheck} />
          <div className="law-list">
            {laws.map((law) => (
              <div className="law-item" key={law.name}>
                <strong>{law.name}</strong>
                <p>{law.detail}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Before you buy checklist"
            subtitle={`${checkedCount} of ${BUYING_CHECKLIST.length} completed`}
            icon={ClipboardCheck}
            action={checkedCount > 0 ? (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setChecklist(BUYING_CHECKLIST.map(() => false))}>Reset</Button>
            ) : null}
          />
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(checkedCount / BUYING_CHECKLIST.length) * 100}%` }} />
          </div>
          <ul className="checklist">
            {BUYING_CHECKLIST.map((item, index) => (
              <li key={item}>
                <label className="checklist-item">
                  <input
                    type="checkbox"
                    checked={checklist[index] || false}
                    onChange={() => toggleChecklist(setChecklist, index)}
                  />
                  <span className={checklist[index] ? 'checklist-done' : ''}>{item}</span>
                </label>
              </li>
            ))}
          </ul>
          {checkedCount === BUYING_CHECKLIST.length ? (
            <div className="checklist-complete"><CheckCircle2 size={17} /> Ready to shop with confidence.</div>
          ) : null}
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Quick rights check"
          subtitle="4 practical questions to test what you learned"
          icon={GraduationCap}
          action={quizSubmitted ? (
            <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => { setAnswers({}); setQuizSubmitted(false); }}>Retake quiz</Button>
          ) : null}
        />
        {quizSubmitted ? (
          <div className="quiz-result">
            <Badge tone={score === RIGHTS_QUIZ.length ? 'success' : score >= 2 ? 'info' : 'warning'}>
              Score: {score} / {RIGHTS_QUIZ.length}
            </Badge>
            <p>{score === RIGHTS_QUIZ.length ? 'Excellent — you know your consumer rights.' : 'Review the explanations below and retake the quiz anytime.'}</p>
          </div>
        ) : null}
        <div className="quiz-list">
          {RIGHTS_QUIZ.map((q, qIndex) => {
            const chosen = answers[q.id];
            const showResult = quizSubmitted || chosen !== undefined;
            return (
              <div className="quiz-item" key={q.id}>
                <p className="quiz-question"><span>{qIndex + 1}.</span> {q.question}</p>
                <div className="quiz-options">
                  {q.options.map((option, optIndex) => {
                    const selected = chosen === optIndex;
                    const correct = q.answer === optIndex;
                    const state = showResult && correct ? 'quiz-correct' : showResult && selected && !correct ? 'quiz-wrong' : selected ? 'quiz-selected' : '';
                    return (
                      <button
                        key={option}
                        type="button"
                        className={`quiz-option ${state}`.trim()}
                        onClick={() => setAnswers((current) => ({ ...current, [q.id]: optIndex }))}
                      >
                        <span className="quiz-letter">{String.fromCharCode(65 + optIndex)}</span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted ? (
                  <p className="quiz-explanation"><strong>{chosen === q.answer ? 'Correct.' : `Correct answer: ${q.options[q.answer]}.`}</strong> {q.explanation}</p>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="form-actions">
          <span className="muted-text">Answer all questions, then check your score.</span>
          <Button
            variant="primary"
            icon={CheckCircle2}
            disabled={Object.keys(answers).length < RIGHTS_QUIZ.length}
            onClick={() => setQuizSubmitted(true)}
          >
            Check my answers
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader
          title={`Official ${jurisdiction.label} consumer resources`}
          subtitle="Verified government and recognised public bodies"
          icon={ExternalLink}
        />
        <div className="resource-grid">
          {resources.map((resource) => <OfficialLinkCard key={resource.url} resource={resource} />)}
        </div>
      </Card>
    </div>
  );
}
