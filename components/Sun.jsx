// The twelve petal sunburst used as a bullet, in the ticker and on tags.
export default function Sun() {
  return (
    <svg className="burst" viewBox="-12 -12 24 24" fill="currentColor" aria-hidden="true">
      <circle r="3" />
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cy="-8" rx="1.4" ry="3.4" transform={`rotate(${i * 30})`} />)}
    </svg>
  );
}
