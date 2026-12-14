// Kept apart from LogbookComponents so it can paint before the Logbook chunk arrives.
import "./logbook-skeleton.css";

const Block = ({ className = "" }) => (
  <span className={`lb-skeleton-block ${className}`} />
);

const Panel = ({ rows }) => (
  <div className="lb-skeleton-card">
    <Block className="is-heading" />
    {Array.from({ length: rows }, (_, index) => (
      <Block key={index} className="is-row" />
    ))}
  </div>
);

/** Dashboard-shaped placeholder for the area below the page header. */
export function LogbookBodySkeleton() {
  return (
    <div className="lb-skeleton-body" role="status">
      <span className="lb-skeleton-sr-only">Loading your Logbook…</span>
      <div className="lb-skeleton-metrics" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <Block key={item} className="is-metric" />
        ))}
      </div>
      <div className="lb-skeleton-panels" aria-hidden="true">
        <Panel rows={3} />
        <Panel rows={3} />
      </div>
      <div className="lb-skeleton-panels is-wide-first" aria-hidden="true">
        <Panel rows={4} />
        <Panel rows={4} />
      </div>
    </div>
  );
}

/** Whole-page placeholder, shown until the Logbook code and directory are ready. */
export default function LogbookSkeleton() {
  return (
    <section className="vx-content lb-skeleton-page" aria-label="Logbook">
      <span aria-hidden="true">
        <Block className="is-crumbs" />
      </span>
      <div className="lb-skeleton-head" aria-hidden="true">
        <div className="lb-skeleton-card">
          <Block className="is-kicker" />
          <Block className="is-title" />
          <Block className="is-row" />
          <Block className="is-chips" />
        </div>
        <Block className="is-create-card" />
      </div>
      <LogbookBodySkeleton />
    </section>
  );
}
