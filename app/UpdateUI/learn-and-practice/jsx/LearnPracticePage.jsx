import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Baby,
  BarChart3,
  BookOpenCheck,
  Bone,
  Brain,
  CheckCircle2,
  Clock3,
  Ear,
  Eye,
  FlaskConical,
  LayoutGrid,
  Microscope,
  Pill,
  Play,
  ScanLine,
  Search,
  Stethoscope,
  Trash2,
  Users,
  X,
} from '../../components/icons.jsx'
import PageNavigationHeader from './PageNavigationHeader'
import PracticeFeaturedCard from './PracticeFeaturedCard'
import StartPracticePage from './StartPracticePage'
import CompetencyAnalyticsPage, { restoreCompletedPracticeHistory } from './CompetencyAnalyticsPage'
import { getPracticeSessionTotalMarks, getPracticeSessions, getSessionScore } from './practiceEngine'
import { loadSamplePracticeCards } from './samplePracticeCards'
import {
  LEARN_PRACTICE_SHARED_CARDS_EVENT,
  QUESTION_TYPES,
  START_PRACTICE_DEFAULT_FILTER_KEY,
  START_PRACTICE_SELECTED_CARD_KEY,
  deleteAllSharedPracticeCards,
  getCardFirstQuestionValue,
  getCardSubject,
  getCardYear,
  getPendingPracticeTypeCounts,
  getPracticeCardStatus,
  getPracticeOverview,
  readSharedPracticeCards,
} from './learnPracticeUtils'
import '../../../css-styles/css/Skillassessment/my-skills.css'
import '../css/learn-practice-page.css'

const PRACTICE_SUBJECT_ICONS = {
  AN: [Bone, 'amber'], PY: [Activity, 'green'], BI: [FlaskConical, 'teal'],
  PA: [Microscope, 'violet'], MI: [Microscope, 'amber'], PH: [Pill, 'violet'],
  RD: [ScanLine, 'violet'], CM: [Users, 'green'], PS: [Brain, 'violet'],
  OP: [Eye, 'teal'], EN: [Ear, 'amber'], PE: [Baby, 'green'],
}
const FILTER_ICONS = { 'in-progress': Clock3, completed: CheckCircle2, all: LayoutGrid }

const getSubjectIcon = (competencyCode) => {
  const prefix = String(competencyCode || '').match(/^[a-z]+/i)?.[0]?.toUpperCase()
  return PRACTICE_SUBJECT_ICONS[prefix] || [Stethoscope, 'teal']
}

const matchesSearch = (card, searchText) => [
  card?.competencyCode,
  card?.competencyName,
  getCardSubject(card),
  getCardFirstQuestionValue(card, 'topic'),
  getCardFirstQuestionValue(card, 'topics'),
].some((value) => String(value ?? '').toLowerCase().includes(searchText))

const hasSelectedPracticeCard = () => {
  try {
    return typeof window !== 'undefined' && Boolean(window.sessionStorage.getItem(START_PRACTICE_SELECTED_CARD_KEY))
  } catch {
    return false
  }
}

// Normalise legacy cards and completed sessions so analytics reads one attempt-history shape.
const toAnalyticsCard = (card = {}) => {
  const sessions = getPracticeSessions(card)
  return restoreCompletedPracticeHistory({ ...card, practiceSessions: sessions }, sessions, getSessionScore, getPracticeSessionTotalMarks)
}

export default function LearnPracticePage() {
  const [view, setView] = useState(() => (hasSelectedPracticeCard() ? 'start' : 'list'))
  const [analytics, setAnalytics] = useState(null)
  const [practiceCards, setPracticeCards] = useState(readSharedPracticeCards)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('in-progress')

  useEffect(() => {
    const syncCards = () => setPracticeCards(readSharedPracticeCards())

    window.addEventListener('storage', syncCards)
    window.addEventListener(LEARN_PRACTICE_SHARED_CARDS_EVENT, syncCards)
    return () => {
      window.removeEventListener('storage', syncCards)
      window.removeEventListener(LEARN_PRACTICE_SHARED_CARDS_EVENT, syncCards)
    }
  }, [])

  const statusCounts = useMemo(() => practiceCards.reduce((counts, card) => {
    if (getPracticeCardStatus(card) === 'Complete') counts.completed += 1
    else counts.inProgress += 1
    counts.all += 1
    return counts
  }, { all: 0, inProgress: 0, completed: 0 }), [practiceCards])

  useEffect(() => {
    if (statusFilter === 'in-progress' && statusCounts.inProgress === 0) setStatusFilter('all')
  }, [statusCounts.inProgress, statusFilter])

  const filteredCards = useMemo(() => {
    const searchText = query.trim().toLowerCase()
    return practiceCards.filter((card) => {
      const status = getPracticeCardStatus(card)
      if (statusFilter === 'completed' && status !== 'Complete') return false
      if (statusFilter === 'in-progress' && status !== 'In Progress') return false
      return !searchText || matchesSearch(card, searchText)
    })
  }, [practiceCards, query, statusFilter])

  const overview = useMemo(() => getPracticeOverview(practiceCards), [practiceCards])
  const metrics = [
    { label: 'Available practice', value: overview.available, icon: BookOpenCheck, tone: 'amber' },
    { label: 'In progress', value: overview.inProgress, icon: Clock3, tone: 'green' },
    { label: 'Completed', value: overview.completed, icon: CheckCircle2, tone: 'teal' },
    { label: 'Questions to practise', value: overview.remaining, icon: LayoutGrid, tone: 'violet' },
  ]

  const featuredItems = useMemo(() => practiceCards
    .map((card, index) => {
      const summary = getPracticeOverview([card])
      const dates = [
        card.lastSharedAt,
        card.sharedAt,
        card.createdAt,
        ...(card.practiceSessions || []).map((session) => session.sharedAt || session.createdAt),
      ]
      return {
        key: String(card.id || card.competencyCode || index),
        card,
        subject: getCardSubject(card),
        year: getCardYear(card),
        started: summary.inProgress > 0,
        remaining: summary.remaining,
        shared: Math.max(0, ...dates.map((date) => Date.parse(date) || 0)),
      }
    })
    .filter((item) => item.remaining > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 4), [practiceCards])

  const filterOptions = [
    { key: 'in-progress', label: 'Live practice', count: statusCounts.inProgress },
    { key: 'completed', label: 'Completed', count: statusCounts.completed },
    { key: 'all', label: 'All practice', count: statusCounts.all },
  ]

  const openPracticeCard = (card) => {
    window.sessionStorage.setItem(START_PRACTICE_SELECTED_CARD_KEY, JSON.stringify(card))
    window.sessionStorage.setItem(
      START_PRACTICE_DEFAULT_FILTER_KEY,
      getPracticeCardStatus(card) === 'In Progress' ? 'in-progress' : 'all',
    )
    setView('start')
  }

  const openAnalytics = (card, returnView) => {
    setAnalytics({ card: toAnalyticsCard(card), returnView })
    setView('analytics')
  }

  const handleDeleteAll = () => {
    deleteAllSharedPracticeCards(practiceCards)
    setPracticeCards([])
  }

  if (view === 'analytics' && analytics) {
    return (
      <CompetencyAnalyticsPage
        card={analytics.card}
        backLabel={analytics.returnView === 'start' ? 'Back to practice' : 'Back to Learn & Practice'}
        onBack={() => {
          setPracticeCards(readSharedPracticeCards())
          setView(analytics.returnView)
          setAnalytics(null)
        }}
      />
    )
  }

  if (view === 'start') {
    return (
      <StartPracticePage
        onOpenAnalytics={(card) => openAnalytics(card, 'start')}
        onBack={() => {
          setPracticeCards(readSharedPracticeCards())
          setView('list')
        }}
      />
    )
  }

  return (
    <section className="vx-content ospe-page my-skills-page learn-practice-page">
      <div className="ospe-shell my-skills-shell learn-practice-shell">
        <div className="learn-practice-page-navigation">
          <PageNavigationHeader items={['My Pages', 'Learn & Practice']} canBack={false} canForward={false} />
          {practiceCards.length > 0 ? (
            <button
              type="button"
              className="lp-icon-btn learn-practice-delete-btn"
              onClick={handleDeleteAll}
              aria-label="Delete all shared practice cards"
              title="Delete all shared practice cards"
            >
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
        <header className="my-skills-overview learn-practice-page-head">
          <div className="my-skills-overview-main">
            <span className="ospe-kicker">My learning</span>
            <div className="my-skills-overview-copy">
              <h1>Learn &amp; Practice</h1>
              <p>Practise shared questions, build your understanding and follow your progress.</p>
            </div>
          </div>
          <PracticeFeaturedCard items={featuredItems} onOpen={openPracticeCard} />
        </header>

        <section className="learn-practice-metrics" aria-label="Practice overview">
          {metrics.map(({ label, value, icon: MetricIcon, tone }) => (
            <div className="learn-practice-metric" data-tone={tone} key={label}>
              <span className="learn-practice-metric-icon"><MetricIcon size={18} /></span>
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </section>

        <div className="learn-practice-filter-bar">
          <div className="learn-practice-filter-group" role="group" aria-label="Filter practice cards by status">
            {filterOptions.map((option) => {
              const FilterIcon = FILTER_ICONS[option.key]
              const isActive = statusFilter === option.key
              return (
                <button
                  key={option.key}
                  type="button"
                  className={`learn-practice-filter-btn ${isActive ? 'is-active' : ''}`.trim()}
                  onClick={() => setStatusFilter(option.key)}
                  aria-pressed={isActive}
                >
                  <FilterIcon size={15} />
                  {option.label}
                  <span>{option.count}</span>
                </button>
              )
            })}
          </div>

          <div className="learn-practice-toolbar">
            <label className="lp-search">
              <Search size={16} />
              <input
                type="search"
                aria-label="Search practice"
                value={query}
                placeholder="Search competency or subject"
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            {query.trim() ? (
              <button type="button" className="lp-btn" onClick={() => setQuery('')}>
                <X size={14} />
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <section className="learn-practice-card-grid" aria-label="Shared practice">
          {filteredCards.map((card) => {
            const competencyName = card.competencyName || `Competency ${card.competencyCode}`
            const pendingCounts = getPendingPracticeTypeCounts(card)
            const [SubjectIcon, subjectTone] = getSubjectIcon(card.competencyCode)
            const cardOverview = getPracticeOverview([card])
            const cardStatus = cardOverview.completed
              ? 'Completed'
              : cardOverview.inProgress
                ? 'In progress'
                : getPracticeCardStatus(card) === 'Complete' ? 'Expired' : 'Not started'

            return (
              <article key={card.id ?? card.competencyCode} className="learn-practice-card" data-tone={subjectTone}>
                <div className="learn-practice-card-head">
                  <span className="learn-practice-card-icon"><SubjectIcon size={20} /></span>
                  <span className="learn-practice-card-context">
                    <span>{getCardSubject(card)}</span>
                    <span className="learn-practice-card-year">{getCardYear(card)}</span>
                  </span>
                  <span className={`lp-status ${cardStatus === 'Completed' ? 'is-approved' : 'is-pending'}`}>
                    {cardStatus}
                  </span>
                </div>

                <h3 className="learn-practice-card-title" title={`${card.competencyCode}: ${competencyName}`}>
                  <span className="learn-practice-title-code">{card.competencyCode}</span> {competencyName}
                </h3>

                <div className="learn-practice-question-mix" aria-label={`${card.competencyCode} question type counts`}>
                  {QUESTION_TYPES.map(([key, label]) => (
                    <div className="learn-practice-question-type" key={key}>
                      <span className="learn-practice-question-total">
                        <strong>{card[key] || '-'}</strong>
                        <span>{label}</span>
                      </span>
                      {pendingCounts[key] > 0 ? (
                        <span
                          className="learn-practice-notification-badge"
                          title={`${pendingCounts[key]} questions in live practice`}
                          aria-label={`${pendingCounts[key]} ${label} questions in live practice`}
                        >
                          {pendingCounts[key]}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>

                <footer className="learn-practice-footer">
                  <button
                    type="button"
                    className="lp-btn learn-practice-analytics-btn"
                    aria-label={`View analytics for ${card.competencyCode}`}
                    onClick={() => openAnalytics(card, 'list')}
                  >
                    <BarChart3 size={16} />
                    Analytics
                  </button>
                  <button
                    type="button"
                    className="lp-btn lp-primary learn-practice-start-btn"
                    onClick={() => openPracticeCard(card)}
                  >
                    <Play size={14} />
                    Start practice
                  </button>
                </footer>
              </article>
            )
          })}

          {!filteredCards.length ? (
            <div className="learn-practice-empty">
              <BookOpenCheck size={28} />
              <h3>{practiceCards.length ? 'No matching practice' : 'No shared practice yet'}</h3>
              <p>
                {practiceCards.length
                  ? 'Try another search or status filter.'
                  : 'Practice shared by your faculty will appear here.'}
              </p>
              {!practiceCards.length ? (
                <button type="button" className="lp-btn" onClick={() => setPracticeCards(loadSamplePracticeCards())}>
                  <Play size={14} />
                  Load sample practice
                </button>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </section>
  )
}
