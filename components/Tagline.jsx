// Large type statement. Each word is its own span so PageEffects can light them one at a time on scroll.
export default function Tagline({ children, ...rest }) {
  return (
    <section className="tagline" {...rest}><div className="wrap"><p>
      {String(children).trim().split(/\s+/).map((w, i) => [i ? ' ' : null, <span className="w" key={i}>{w}</span>])}
    </p></div></section>
  );
}
