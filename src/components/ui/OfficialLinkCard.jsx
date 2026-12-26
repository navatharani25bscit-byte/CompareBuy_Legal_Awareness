import { ExternalLink, ShieldCheck } from 'lucide-react';

export default function OfficialLinkCard({ resource }) {
  return (
    <a className="resource-card" href={resource.url} target="_blank" rel="noopener noreferrer">
      <div className="resource-card-top">
        <span className="resource-icon"><ShieldCheck size={17} /></span>
        <span className="resource-org">{resource.org}</span>
        <ExternalLink size={15} className="resource-external" />
      </div>
      <h4>{resource.name}</h4>
      <p>{resource.description}</p>
      <span className="resource-url">{resource.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
    </a>
  );
}
