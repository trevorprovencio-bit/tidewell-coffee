import { SOCIALS } from '@/lib/site';

export default function Socials({ where }) {
  return (
    <div className={`socials ${where}`}>
      <span className="socials-label">Follow along</span>
      {SOCIALS.map(([name, handle, href]) => (
        <a key={handle} href={href} target="_blank" rel="noopener" aria-label={`${name} on Instagram`}>
          <i className="ph ph-instagram-logo" aria-hidden="true"></i>@{handle}
        </a>
      ))}
    </div>
  );
}
