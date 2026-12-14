import { ChevronLeft, ChevronRight } from '../../components/icons.jsx'
import '../css/page-navigation-header.css'

/** Back/forward history controls followed by a breadcrumb trail. */
export default function PageNavigationHeader({ items = [], onBack, onForward, canBack = true, canForward = true }) {
  const breadcrumbItems = items
    .map((item) => (typeof item === 'string' ? { label: item } : item))
    .filter((item) => item?.label)

  if (!breadcrumbItems.length) return null

  return (
    <nav className="page-navigation-header" aria-label="Page navigation">
      <div className="page-navigation-history" aria-label="History controls">
        <button type="button" onClick={() => (onBack ? onBack() : window.history.back())} disabled={!canBack} aria-label="Go back">
          <ChevronLeft size={16} strokeWidth={2.2} />
        </button>
        <button type="button" onClick={() => (onForward ? onForward() : window.history.forward())} disabled={!canForward} aria-label="Go forward">
          <ChevronRight size={16} strokeWidth={2.2} />
        </button>
      </div>

      <span className="page-navigation-divider" aria-hidden="true" />

      <ol className="page-navigation-crumbs">
        {breadcrumbItems.map((item, index) => {
          const isCurrent = index === breadcrumbItems.length - 1
          return (
            <li key={`${item.label}-${index}`} className={isCurrent ? 'is-current' : ''}>
              {item.onClick && !isCurrent ? (
                <button type="button" className="page-navigation-parent" onClick={item.onClick}>{item.label}</button>
              ) : item.label}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
