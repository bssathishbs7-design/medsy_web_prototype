import { useEffect, useMemo, useRef, useState } from 'react'
import AssignmentIcon from '@mui/icons-material/Assignment'
import BarChartIcon from '@mui/icons-material/BarChart'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import GridViewIcon from '@mui/icons-material/GridView'
import LocalActivityIcon from '@mui/icons-material/LocalActivity'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import SearchIcon from '@mui/icons-material/Search'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import CircularProgress from '@mui/material/CircularProgress'
import DashboardSummaryPage from '../commoncomponents/DashboardSummaryPage'
import {
  formatSkillOpenCountdown,
  resolveActivityScheduleState,
  resolveSkillYearLabel,
} from '../../utils/skillAssessmentMappers'
import '../../css-styles/css/Skillassessment/ospe-activity.css'
import '../../css-styles/css/Skillassessment/my-skills.css'
import '../../css-styles/css/commoncomponents/dashboard.css'

const statusFilters = ['All', 'Assigned', 'Live Activity', 'Completed', 'Activity Results']

const muiIcon =
  (Icon) =>
    ({ size = 16, strokeWidth, sx, ...props }) =>
      <Icon sx={{ fontSize: size, ...sx }} {...props} />

const Activity = muiIcon(LocalActivityIcon)
const CalendarDays = muiIcon(CalendarMonthIcon)
const ChartColumn = muiIcon(BarChartIcon)
const CheckCircle2 = muiIcon(CheckCircleOutlineIcon)
const ClipboardList = muiIcon(AssignmentIcon)
const LayoutGrid = muiIcon(GridViewIcon)
const Play = muiIcon(PlayArrowIcon)
const Search = muiIcon(SearchIcon)
const ChevronLeft = muiIcon(ChevronLeftIcon)
const ChevronRight = muiIcon(ChevronRightIcon)

const metricToFilter = {
  Assigned: 'Assigned',
  'Live Activity': 'Live Activity',
  Completed: 'Completed',
  'Activity Results': 'Activity Results',
}

const normalizeText = (value) => String(value ?? '').trim()
const normalizeLower = (value) => normalizeText(value).toLowerCase()
const buildAnalyticsKey = (item) => [item?.id, item?.title, item?.type, item?.studentId, item?.studentName].map(normalizeText).join('::')

const ExpandMore = muiIcon(ExpandMoreIcon)

function SkillActivityFilterDropdown({ label, value, placeholder, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const selectedLabel = value || placeholder

  return (
    <div
      className={`dashboard-summary-toolbar-field dashboard-summary-filter ${isOpen ? 'is-open' : ''}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
    >
      <span>{label}</span>
      <button
        type="button"
        className="dashboard-summary-filter-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>{selectedLabel}</span>
        <ExpandMore size={16} />
      </button>
      {isOpen ? (
        <div className="dashboard-summary-filter-menu" role="listbox">
          <button
            type="button"
            role="option"
            aria-selected={!value}
            className={!value ? 'is-selected' : ''}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onChange('')
              setIsOpen(false)
            }}
          >
            {placeholder}
          </button>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={value === option}
              className={value === option ? 'is-selected' : ''}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange(option)
                setIsOpen(false)
              }}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function ActivityCard({ item, onStartActivity, onViewResult, onSelectAnalytics, isSelected = false, scheduleNow = Date.now() }) {
  const normalizeScheduleValue = (value) => {
    const text = String(value ?? '').trim()
    return text && text.toLowerCase() !== 'not set' ? text : ''
  }
  const attemptValue = item.attemptCount?.split('/')?.[0]?.trim() ?? '1'
  const normalizedAttemptValue = Number.parseInt(attemptValue, 10) > 0 ? attemptValue : '1'
  const typeToneClass = `is-${String(item.type).toLowerCase().replace(/\s+/g, '-')}`
  const normalizedAction = String(item.action ?? '').trim().toLowerCase()
  const isViewAction = Boolean(item.resultsPublished)
  const { openTs, isLocked } = resolveActivityScheduleState(item, scheduleNow)
  const isScheduleLocked = !isViewAction && isLocked
  const scheduleHasOpened = openTs > 0 && !isScheduleLocked
  const countdownLabel = isScheduleLocked ? formatSkillOpenCountdown(openTs, scheduleNow) : ''
  const displayDate = normalizeScheduleValue(item.scheduledDate) || normalizeScheduleValue(item.createdDate)
  const displayTime = normalizeScheduleValue(item.scheduledTime) || normalizeScheduleValue(item.createdTime)
  const hasDisplayDate = Boolean(displayDate)
  const hasDisplayTime = Boolean(displayTime)
  const isCompleted = item.status === 'Completed'
  const checklistOnly = Boolean(item.checklistOnly)
  const isAwaitingChecklist = checklistOnly && !isViewAction
  const isAwaitingResults = isCompleted && !isViewAction
  const isReadyAction =
    isViewAction
    || (!isAwaitingChecklist && !isCompleted && !isScheduleLocked && (
      item.tone === 'primary'
      || normalizedAction === 'start activity'
      || scheduleHasOpened
    ))
  const buttonLabel = isAwaitingChecklist
    ? 'Awaiting results'
    : (isScheduleLocked
    ? (countdownLabel
      ? `Starts in ${countdownLabel}`
      : (hasDisplayTime
        ? `Opens at ${displayTime}`
        : 'Yet to Start'))
    : (isViewAction
      ? 'View Results'
      : (isAwaitingResults
        ? (item.action ?? 'Awaiting results')
        : (isReadyAction ? 'Start Activity' : 'Yet to Start'))))
  const displayStatus = isAwaitingChecklist
    ? (item.status ?? 'Assigned')
    : (isScheduleLocked
    ? 'Scheduled'
    : (isCompleted
      ? 'Completed'
      : (String(item.status).toLowerCase() === 'live activity'
        || normalizedAction === 'start activity'
        || scheduleHasOpened
        ? 'Live Activity'
        : (item.status ?? 'Assigned'))))
  const statusToneClass = `is-${String(displayStatus).toLowerCase().replace(/\s+/g, '-')}`

  return (
    <article
      className={`my-skills-activity-card${isSelected ? ' is-selected' : ''}`}
      onClick={() => (item.status === 'Completed' || isViewAction) && onSelectAnalytics?.(item)}
    >
      <div className="my-skills-activity-card-head">
        <span className={`my-skills-activity-type ${typeToneClass}`}>{item.type}</span>
        {checklistOnly ? <span className="my-skills-attempt-pill">Checklist only</span> : null}
        <span className={`my-skills-status-pill ${statusToneClass}`}>{displayStatus}</span>
      </div>

      <strong className="my-skills-activity-title">{item.title}</strong>

      <div className="my-skills-activity-info-row">
        <span className="my-skills-attempt-pill">Attempt {normalizedAttemptValue}</span>
        {hasDisplayDate ? (
          <span className="my-skills-date-pill">
            <CalendarDays size={12} strokeWidth={2} />
            {displayDate}
          </span>
        ) : null}
        {hasDisplayTime ? (
          <span className="my-skills-time-pill">
            {displayTime}
          </span>
        ) : null}
      </div>

      <div className="my-skills-activity-foot">
        <button
          type="button"
          className={`tool-btn ${isViewAction ? 'ghost' : isReadyAction ? 'green' : 'ghost'} my-skills-activity-cta ${!isReadyAction ? 'is-muted' : ''}`}
          onClick={(event) => {
            event.stopPropagation()
            if (!isReadyAction) return
            if (isViewAction) onViewResult?.(item)
            else onStartActivity?.(item)
          }}
          disabled={!isReadyAction}
        >
          {isReadyAction && !isViewAction ? <Play size={12} strokeWidth={2.2} /> : null}
          {buttonLabel}
        </button>
      </div>
    </article>
  )
}

export default function MySkillActivityPage({
  assignedActivities = [],
  evaluationRecords = [],
  completedEvaluationRows = [],
  domainSeriesByActivity = {},
  skillBoardLoading = false,
  onStartActivity,
  onViewResult,
}) {
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeMetric, setActiveMetric] = useState('Overall Activity')
  const [query, setQuery] = useState('')
  const [activityTypeFilter, setActivityTypeFilter] = useState('')
  const [activityNameFilter, setActivityNameFilter] = useState('')
  const [selectedAnalyticsKey, setSelectedAnalyticsKey] = useState('')
  const [activeLiveIndex, setActiveLiveIndex] = useState(0)
  const [scheduleNow, setScheduleNow] = useState(() => Date.now())
  const analyticsSectionRef = useRef(null)
  const activityBoardRef = useRef(null)

  const activityItems = useMemo(() => {
    const mapped = assignedActivities.map((item) => {
      const apiAction = String(item.action ?? '').trim()
      // Published checklist evaluations do not require a student submission.
      const canViewResults = Boolean(item.resultsPublished)
      const resolvedAction = canViewResults
        ? 'View Results'
        : (apiAction === 'View Results'
          ? 'Yet to Start'
          : (apiAction || (item.status === 'Completed' ? 'Awaiting results' : 'Start Activity')))

      return {
        ...item,
        yearLabel: resolveSkillYearLabel(item.yearLabel, item.learner?.year_name ?? item.learner?.yearName),
        action: resolvedAction,
        tone: canViewResults
          ? 'secondary'
          : (item.tone ?? (item.status === 'Completed' ? 'ghost' : 'primary')),
        status: canViewResults ? 'Completed' : (item.status ?? 'Assigned'),
        resultsPublished: canViewResults,
      }
    })
    return mapped
  }, [assignedActivities])

  useEffect(() => {
    const hasScheduled = activityItems.some((item) => resolveActivityScheduleState(item).isLocked)
    if (!hasScheduled) return undefined
    const timer = window.setInterval(() => setScheduleNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [activityItems])

  const getEffectiveStatus = (item, nowMs = scheduleNow) => {
    if (item.resultsPublished) return 'Completed'
    const schedule = resolveActivityScheduleState(item, nowMs)
    if (schedule.isLocked) return 'Scheduled'
    if (item.status === 'Completed') return 'Completed'
    const action = String(item.action ?? '').trim().toLowerCase()
    if (item.status === 'Live Activity' || action === 'start activity') return 'Live Activity'
    if (schedule.openTs > 0 && !schedule.isLocked) return 'Live Activity'
    return item.status ?? 'Assigned'
  }

  const viewableResultActivities = useMemo(() => (
    activityItems.filter((item) => Boolean(item.resultsPublished))
  ), [activityItems])

  const analyticReadyItems = viewableResultActivities

  const activityTypeOptions = useMemo(() => (
    [...new Set(activityItems.map((item) => normalizeText(item.type)).filter(Boolean))].sort((left, right) => (
      left.localeCompare(right)
    ))
  ), [activityItems])

  const activityNameOptions = useMemo(() => {
    const scopedItems = activityTypeFilter
      ? activityItems.filter((item) => normalizeText(item.type) === activityTypeFilter)
      : activityItems
    return [...new Set(scopedItems.map((item) => normalizeText(item.title)).filter(Boolean))].sort((left, right) => (
      left.localeCompare(right)
    ))
  }, [activityItems, activityTypeFilter])

  useEffect(() => {
    if (!activityNameFilter) return
    if (!activityNameOptions.includes(activityNameFilter)) {
      setActivityNameFilter('')
    }
  }, [activityNameFilter, activityNameOptions])

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return activityItems.filter((item) => {
      const effectiveStatus = getEffectiveStatus(item)
      const matchesFilter = activeFilter === 'All'
        ? true
        : activeFilter === 'Activity Results'
          ? Boolean(item.resultsPublished)
          : activeFilter === 'Assigned'
            ? (effectiveStatus === 'Assigned' || effectiveStatus === 'Scheduled')
            : activeFilter === 'Live Activity'
              ? effectiveStatus === 'Live Activity'
              : item.status === activeFilter && effectiveStatus !== 'Scheduled'
      const matchesType = !activityTypeFilter || normalizeText(item.type) === activityTypeFilter
      const matchesActivity = !activityNameFilter || normalizeText(item.title) === activityNameFilter
      const matchesQuery = normalizedQuery
        ? [item.title, item.type, effectiveStatus].some((value) => String(value).toLowerCase().includes(normalizedQuery))
        : true
      return matchesFilter && matchesType && matchesActivity && matchesQuery
    })
  }, [activityItems, activeFilter, activityNameFilter, activityTypeFilter, query, scheduleNow])

  const selectedAnalyticsActivity = useMemo(() => {
    const explicitMatch = analyticReadyItems.find((item) => buildAnalyticsKey(item) === selectedAnalyticsKey)
    if (explicitMatch) return explicitMatch

    const visibleCompletedMatch = filteredItems.find((item) => (
      analyticReadyItems.some((candidate) => buildAnalyticsKey(candidate) === buildAnalyticsKey(item))
    ))

    return visibleCompletedMatch ?? analyticReadyItems[0] ?? null
  }, [analyticReadyItems, filteredItems, selectedAnalyticsKey])

  const selectedActivityEvaluationRecords = useMemo(() => {
    if (!selectedAnalyticsActivity) return []

    const selectedTitle = normalizeLower(selectedAnalyticsActivity.title)
    const selectedType = normalizeLower(selectedAnalyticsActivity.type)

    const selectedId = normalizeText(selectedAnalyticsActivity.id)
    return evaluationRecords.filter((record) => (
      normalizeText(record.id) === selectedId
      || (
        normalizeLower(record.activityName) === selectedTitle
        && normalizeLower(record.activityType) === selectedType
      )
    ))
  }, [evaluationRecords, selectedAnalyticsActivity])

  const selectedActivityCompletedRows = useMemo(() => {
    if (!selectedAnalyticsActivity) return []

    const selectedId = normalizeText(selectedAnalyticsActivity.id)
    const selectedTitle = normalizeLower(selectedAnalyticsActivity.title)
    const selectedType = normalizeLower(selectedAnalyticsActivity.type)
    const selectedStudentId = normalizeLower(selectedAnalyticsActivity.studentId)
    const selectedStudentName = normalizeLower(selectedAnalyticsActivity.studentName)
    const selectedRegisterId = normalizeLower(selectedAnalyticsActivity.registerId)

    const matchingRows = completedEvaluationRows.filter((row) => {
      const activityMatches = (
        normalizeText(row.activityId) === selectedId
        || (
          normalizeLower(row.activityName) === selectedTitle
          && normalizeLower(row.activityType) === selectedType
        )
      )
      if (!activityMatches) return false

      if (!(selectedStudentId || selectedStudentName || selectedRegisterId)) return true

      return (
        normalizeLower(row.studentId) === selectedStudentId
        || normalizeLower(row.studentName) === selectedStudentName
        || normalizeLower(row.registerId) === selectedRegisterId
      )
    })

    return matchingRows.sort((left, right) => {
      const attemptDiff = (Number(right.attemptNumber) || 0) - (Number(left.attemptNumber) || 0)
      if (attemptDiff !== 0) return attemptDiff
      return (Date.parse(right.submittedAt ?? '') || 0) - (Date.parse(left.submittedAt ?? '') || 0)
    })
  }, [completedEvaluationRows, selectedAnalyticsActivity])

  const selectedActivityAssignedRows = useMemo(() => (
    selectedAnalyticsActivity ? [selectedAnalyticsActivity] : []
  ), [selectedAnalyticsActivity])

  const selectedServerDomainSeries = useMemo(() => {
    if (!selectedAnalyticsActivity) return null
    const aid = normalizeText(selectedAnalyticsActivity.id ?? selectedAnalyticsActivity.activityId)
    if (!aid || !domainSeriesByActivity || typeof domainSeriesByActivity !== 'object') return null
    const series = domainSeriesByActivity[aid]
      ?? domainSeriesByActivity[String(aid)]
      ?? null
    if (!series) return null
    // Prefer server series whenever present for a published/completed activity.
    if (
      selectedAnalyticsActivity.resultsPublished
      || normalizeLower(selectedAnalyticsActivity.status) === 'completed'
      || normalizeLower(selectedAnalyticsActivity.action).includes('view result')
    ) {
      return series
    }
    return null
  }, [domainSeriesByActivity, selectedAnalyticsActivity])

  useEffect(() => {
    if (!selectedAnalyticsKey || !analyticsSectionRef.current) return

    analyticsSectionRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }, [selectedAnalyticsKey])

  const kpiItems = useMemo(() => ([
    { label: 'Assigned', value: activityItems.filter((item) => getEffectiveStatus(item) === 'Assigned' || getEffectiveStatus(item) === 'Scheduled').length, icon: ClipboardList, tone: 'is-assigned' },
    { label: 'Live Activity', value: activityItems.filter((item) => getEffectiveStatus(item) === 'Live Activity').length, icon: Activity, tone: 'is-live', isLive: true },
    { label: 'Completed', value: activityItems.filter((item) => item.status === 'Completed').length, icon: CheckCircle2, tone: 'is-completed' },
    { label: 'Overall Activity', value: activityItems.length, icon: LayoutGrid, tone: 'is-overall' },
    {
      label: 'Activity Results',
      value: viewableResultActivities.length,
      icon: ChartColumn,
      tone: 'is-results',
    },
  ]), [activityItems, scheduleNow, viewableResultActivities.length])

  const liveActivities = useMemo(
    () => activityItems.filter((item) => getEffectiveStatus(item) === 'Live Activity'),
    [activityItems, scheduleNow],
  )
  const liveActivity = liveActivities[activeLiveIndex] ?? liveActivities[0] ?? null
  const scheduledHeroActivity = useMemo(() => {
    const scheduled = activityItems.filter((item) => getEffectiveStatus(item) === 'Scheduled')
    return scheduled[0] ?? null
  }, [activityItems, scheduleNow])
  const heroActivity = liveActivity ?? scheduledHeroActivity
  const heroSchedule = heroActivity ? resolveActivityScheduleState(heroActivity, scheduleNow) : null
  const heroCountdown = heroSchedule?.isLocked
    ? formatSkillOpenCountdown(heroSchedule.openTs, scheduleNow)
    : ''
  const hasMultipleLiveActivities = liveActivities.length > 1

  useEffect(() => {
    if (activeLiveIndex >= liveActivities.length) {
      setActiveLiveIndex(0)
    }
  }, [activeLiveIndex, liveActivities.length])

  const moveLiveActivity = (direction) => {
    if (!hasMultipleLiveActivities) return

    setActiveLiveIndex((current) => (
      (current + direction + liveActivities.length) % liveActivities.length
    ))
  }

  const handleMetricClick = (label) => {
    setActiveMetric(label)
    setActiveFilter(metricToFilter[label] ?? 'All')
    window.requestAnimationFrame(() => {
      activityBoardRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }

  const handleFilterClick = (filter) => {
    setActiveFilter(filter)
    if (filter === 'Activity Results') {
      setActiveMetric('Activity Results')
      return
    }
    setActiveMetric(filter === 'All' ? 'Overall Activity' : filter)
  }

  const handleActivityAction = (item) => {
    onStartActivity?.(item)
  }

  const handleViewResult = (item) => {
    onViewResult?.(item)
  }

  const handleSelectAnalytics = (item) => {
    setSelectedAnalyticsKey(buildAnalyticsKey(item))
  }

  return (
    <section className="vx-content ospe-page my-skills-page">
      <div className="ospe-shell my-skills-shell">
        <nav className="my-skills-page-navigation" aria-label="Page navigation">
          <span className="my-skills-page-navigation-arrows" aria-hidden="true">‹&nbsp;&nbsp;›</span>
          <span>My Pages</span>
          <strong>/ My Skill Activity</strong>
        </nav>
        <section className="my-skills-overview">
          <div className="my-skills-overview-main">
            <span className="ospe-kicker">My Skills</span>
            <div className="my-skills-overview-copy">
              <h1>My Skill Activity</h1>
              <p>{skillBoardLoading ? 'Loading your skill activities…' : activityItems.length ? `${activityItems.length} activities linked to your profile.` : 'There is no activity assigned to you.'}</p>
            </div>
            <div className="my-skills-overview-inline">
              <span><strong>{activityItems.length}</strong> Overall</span>
              <span><strong>{kpiItems[1].value}</strong> Live</span>
              <span><strong>{kpiItems[4].value}</strong> Results</span>
            </div>
          </div>

          <div className="my-skills-live-card">
            <div className="my-skills-live-card-top">
              <span className="my-skills-live-indicator">
                <span className="my-skills-live-indicator-dot" aria-hidden="true" />
                {heroSchedule?.isLocked ? 'Scheduled activity' : 'Live activity'}
              </span>
              <span className="my-skills-live-card-date">{heroActivity?.scheduledDate ?? heroActivity?.createdDate ?? 'No date'}</span>
            </div>
            <div className="my-skills-live-card-content" key={heroActivity?.id ?? heroActivity?.title ?? 'empty-live'}>
              <strong
                className="my-skills-live-card-title"
                title={heroActivity?.title ?? 'No activity right now'}
              >
                {heroActivity?.title ?? 'No activity right now'}
              </strong>
              <p>
                {heroActivity
                  ? (heroSchedule?.isLocked
                    ? `Opens at ${heroActivity.scheduledTime || 'scheduled time'}.`
                    : 'Activity is ready to start now.')
                  : 'New active assignments will appear here when they are available.'}
              </p>
            </div>
            {heroActivity ? (
              <div className="my-skills-live-card-actions">
                <button
                  type="button"
                  className={`tool-btn ${heroSchedule?.isLocked ? 'ghost' : 'green'} my-skills-live-card-cta`}
                  disabled={Boolean(heroSchedule?.isLocked)}
                  onClick={() => {
                    if (heroSchedule?.isLocked) return
                    onStartActivity?.(heroActivity)
                  }}
                >
                  {!heroSchedule?.isLocked ? <Play size={13} strokeWidth={2.2} /> : null}
                  {heroSchedule?.isLocked
                    ? (heroCountdown ? `Starts in ${heroCountdown}` : (heroActivity?.action ?? 'Yet to Start'))
                    : 'Start Activity'}
                </button>
                {hasMultipleLiveActivities ? (
                  <div className="my-skills-live-slider-controls" aria-label="Live activity slider controls">
                    <button type="button" className="my-skills-live-slider-btn" onClick={() => moveLiveActivity(-1)} aria-label="Previous live activity">
                      <ChevronLeft size={16} strokeWidth={2.2} />
                    </button>
                    <span className="my-skills-live-slider-count">{activeLiveIndex + 1}/{liveActivities.length}</span>
                    <button type="button" className="my-skills-live-slider-btn" onClick={() => moveLiveActivity(1)} aria-label="Next live activity">
                      <ChevronRight size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
            {hasMultipleLiveActivities ? (
              <div className="my-skills-live-slider-dots" aria-label="Live activities">
                {liveActivities.map((item, index) => (
                  <button
                    key={`${item.id ?? item.title}-${index}`}
                    type="button"
                    className={`my-skills-live-slider-dot ${index === activeLiveIndex ? 'is-active' : ''}`}
                    onClick={() => setActiveLiveIndex(index)}
                    aria-label={`Show live activity ${index + 1}`}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {skillBoardLoading ? (
          <section className="my-skills-metrics-loader dashboard-summary-page-loader" role="status" aria-live="polite">
            <CircularProgress size={40} thickness={4} aria-label="Loading skill data" />
            <strong>Loading your skill data…</strong>
            <p>Fetching activities and dashboard analytics.</p>
          </section>
        ) : (
          <div className="my-skills-metrics-grid" role="list" aria-label="Activity metrics">
            {kpiItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.label}
                  type="button"
                  className={`my-skills-metric-card ${item.tone} ${activeMetric === item.label ? 'is-active' : ''}`}
                  role="listitem"
                  onClick={() => handleMetricClick(item.label)}
                >
                  <span className="my-skills-metric-card-icon">
                    <Icon size={16} strokeWidth={2.1} />
                    {item.isLive ? <span className="my-skills-metric-live-dot" aria-hidden="true" /> : null}
                  </span>
                  <div className="my-skills-metric-card-copy">
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {!skillBoardLoading && activityItems.length > 0 ? (
          <section className="vx-card dashboard-summary-toolbar dashboard-summary-toolbar-panel my-skills-activity-filters" aria-label="Activity filters">
            <div className="dashboard-summary-toolbar-grid">
              <SkillActivityFilterDropdown
                label="Activity Type"
                value={activityTypeFilter}
                placeholder="All types"
                options={activityTypeOptions}
                onChange={(nextValue) => {
                  setActivityTypeFilter(nextValue)
                  setActivityNameFilter('')
                }}
              />

              <SkillActivityFilterDropdown
                label="Activity"
                value={activityNameFilter}
                placeholder="All activities"
                options={activityNameOptions}
                onChange={setActivityNameFilter}
              />

              <label className="dashboard-summary-toolbar-search">
                <span>Search Activity</span>
                <span className="dashboard-summary-toolbar-searchbox">
                  <Search size={14} strokeWidth={2.2} aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search activity name or type"
                  />
                </span>
              </label>
            </div>
          </section>
        ) : null}

        {selectedAnalyticsActivity ? (
          <section ref={analyticsSectionRef} className="my-skills-analytics-shell">
            <DashboardSummaryPage
              embedded
              dataLoading={skillBoardLoading}
              useSampleFallback={false}
              resultsPublished={Boolean(selectedAnalyticsActivity.resultsPublished)}
              heading={`${selectedAnalyticsActivity.title} Dashboard`}
              description={`Analytics for ${selectedAnalyticsActivity.type} based on your activity record.`}
              assignedActivities={selectedActivityAssignedRows}
              evaluationRecords={selectedActivityEvaluationRecords}
              completedEvaluationRows={selectedActivityCompletedRows}
              serverDomainSeries={selectedServerDomainSeries}
              onViewResult={onViewResult}
            />
          </section>
        ) : null}

        <section ref={activityBoardRef} className="my-skills-board-shell">
          <div className="my-skills-toolbar">
            <div className="my-skills-filter-row">
              {statusFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`my-skills-filter-chip ${activeFilter === filter ? 'is-active' : ''}`}
                  onClick={() => handleFilterClick(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="my-skills-board-head">
            <h3>Activity Board</h3>
            <span className="ospe-topic-pill">{filteredItems.length} Activities</span>
          </div>

          {filteredItems.length ? (
            <div className="my-skills-activity-list">
              {filteredItems.map((item) => (
                <ActivityCard
                  key={`${item.status}-${item.title}-${item.type}-${item.studentId ?? item.id ?? ''}`}
                  item={item}
                  onStartActivity={handleActivityAction}
                  onViewResult={handleViewResult}
                  onSelectAnalytics={handleSelectAnalytics}
                  isSelected={buildAnalyticsKey(item) === buildAnalyticsKey(selectedAnalyticsActivity)}
                  scheduleNow={scheduleNow}
                />
              ))}
            </div>
          ) : (
            <div className="my-skills-empty-state" role="status" aria-live="polite">
              <LayoutGrid size={24} strokeWidth={2} aria-hidden="true" />
              <strong>{activityItems.length ? 'No activities found' : 'There is no activity assigned to you'}</strong>
              <p>{activityItems.length ? 'Try changing the status filter or search term.' : 'Assigned activities will appear here once they are available.'}</p>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
