const sections = [
  { id: "best-player-title", label: "Overview" },
  { id: "shortlist", label: "Shortlist" },
  { id: "projections", label: "Projections" },
  { id: "recommendations", label: "Recommendations" },
  { id: "price-watch", label: "Price watch" },
  { id: "player-details", label: "Player details" },
];

export default function BestPlayerSectionNav() {
  return (
    <nav
      aria-label="Analytics sections"
      className="sticky top-0 z-30 rounded-xl border border-border bg-background/95 p-1 shadow-sm backdrop-blur"
    >
      <ul className="flex flex-nowrap gap-2 overflow-x-auto">
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="block whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
