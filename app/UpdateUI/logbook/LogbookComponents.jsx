// Logbook UI (ported from Sathish components/logbook/* and pages/LogbookPage.jsx).
import {
  Component,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  Award,
  Baby,
  Bone,
  BookOpen,
  BriefcaseMedical,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FilePenLine,
  FlaskConical,
  HeartPulse,
  House,
  Info,
  LayoutDashboard,
  LayoutGrid,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  MessageSquare,
  Microscope,
  Monitor,
  Newspaper,
  Paperclip,
  ImagePlus,
  Pill,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Stethoscope,
  Trash2,
  TriangleAlert,
  Undo2,
  UserRound,
  Users,
  X,
} from "./logbookIcons";
import {
  CATEGORIES,
  FACULTY,
  LogbookReaderContext,
  REVIEWERS,
  SAMPLE_POSTINGS,
  STORAGE_KEY,
  STUDENT,
  SUBJECTS,
  actionable,
  actorName,
  attestationLabel,
  availableLogCategories,
  awaitingRemedial,
  belongsTo,
  certificationTarget,
  chainFor,
  changeLogSelection,
  changeSignoff,
  eligibleReviewers,
  entrySubjectLocked,
  entryTitle,
  facultyName,
  formatDate,
  getLogbookField,
  getLogbookGroups,
  getLogbookWorkflow,
  inLastDays,
  isGraded,
  isLoggedEntry,
  latestEntryEvent,
  learnerName,
  learnerRegisterId,
  listLogbookEntries,
  logbookActivityRows,
  logbookInsights,
  matchesRemedial,
  prepareLogbookPhoto,
  reassignEntry,
  recentLogCategories,
  requirementProgress,
  resetLogbook,
  reviewEntries,
  saveLogbookEntry,
  searchEntries,
  signoffEligibility,
  signoffVersion,
  skillProgress,
  startSeparateLogbook,
  subjectLabel,
  newId,
  subjectProgress,
  subjectWriteBlock,
  textLimitFor,
  today,
  updateLogbookEntry,
  useLogbookCommentRead,
  validateEntry,
  waitingDays,
} from "./logbookServices";
import { isLogbookOutage, SAMPLE_READ_ONLY } from "./logbookApi";
import { LogbookBodySkeleton } from "./LogbookSkeleton";

/* ---------- LogbookStorageRecovery.jsx ---------- */
/** Non-destructive recovery when an HTML prototype shares the previous storage namespace. */
export function LogbookStorageRecovery({ message }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (!message?.includes("HTML prototype data")) return null;
  return (
    <div className="lb-storage-recovery">
      <p>
        Your HTML prototype records will remain untouched. A separate app
        Logbook starts with the app’s sample records.
      </p>
      {error && <p role="alert">{error}</p>}
      <button
        className="lb-btn"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await startSeparateLogbook();
          } catch (failure) {
            setError(failure.message);
            setBusy(false);
          }
        }}
      >
        {busy ? "Starting…" : "Start separate app Logbook"}
      </button>
    </div>
  );
}

/* ---------- PageNavigationHeader.jsx ---------- */
function PageNavigationHeader({
  items = [],
  onBack,
  onForward,
  canBack = true,
  canForward = true,
}) {
  const breadcrumbItems = items
    .map((item) => (typeof item === "string" ? { label: item } : item))
    .filter((item) => item?.label);

  if (!breadcrumbItems.length) return null;

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    window.history.back();
  };

  const handleForward = () => {
    if (onForward) {
      onForward();
      return;
    }

    window.history.forward();
  };

  return (
    <nav className="page-navigation-header" aria-label="Page navigation">
      <div className="page-navigation-history" aria-label="History controls">
        <button
          type="button"
          onClick={handleBack}
          disabled={!canBack}
          aria-label="Go back"
        >
          <ChevronLeft size={16} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={handleForward}
          disabled={!canForward}
          aria-label="Go forward"
        >
          <ChevronRight size={16} strokeWidth={2.2} />
        </button>
      </div>

      <span className="page-navigation-divider" aria-hidden="true" />

      <ol className="page-navigation-crumbs">
        {breadcrumbItems.map((item, index) => {
          const isCurrent = index === breadcrumbItems.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className={isCurrent ? "is-current" : ""}
            >
              {item.onClick && !isCurrent ? (
                <button
                  type="button"
                  className="page-navigation-parent"
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              ) : (
                item.label
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- LogbookApprovalSummary.jsx ---------- */
/** Current-round approval evidence; historical rounds remain in the audit history. */
export function LogbookApprovalSummary({
  record,
  chain,
  rows,
  requirements,
  skills,
  children,
}) {
  const round = (record.history || []).slice(
    (record.history || []).findLastIndex((event) => event.action === "submit") +
      1,
  );
  const totals = [
    [
      "Entries",
      rows.filter((entry) => !["Draft", "To do"].includes(entry.status)).length,
    ],
    ["Approved", rows.filter((entry) => entry.status === "Approved").length],
    [
      "Skills certified",
      skills.length
        ? `${skills.filter((skill) => skill.complete).length} / ${skills.length}`
        : "Not configured",
    ],
    [
      "Logged requirements met",
      requirements.length
        ? `${requirements.filter((item) => item.met).length} / ${requirements.length}`
        : "Not configured",
    ],
  ];
  return (
    <>
      <dl className="lb-approval-totals">
        {totals.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd
              className={
                typeof value === "string" && value === "Not configured"
                  ? "is-unconfigured"
                  : undefined
              }
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="lb-approval-notices">{children}</div>
      <section className="lb-approval-chain">
        <header>
          <h3>Approval chain</h3>
          {record.status === "Submitted" && (
            <p className="lb-muted">
              Step {record.step + 1} of {chain.length}
            </p>
          )}
        </header>
        <ol className="lb-signoff-steps">
          {chain.map((id, index) => {
            const decision = round.findLast(
              (event) =>
                event.actor === id &&
                ["approve", "return"].includes(event.action),
            );
            const state =
              decision?.action === "return"
                ? "Returned"
                : decision?.action === "approve" ||
                    record.status === "Completed"
                  ? "Signed"
                  : record.status === "Submitted" && index === record.step
                    ? "Awaiting signature"
                    : record.status === "Returned"
                      ? "Not reached in this round"
                      : "Waiting";
            const tone =
              state === "Signed"
                ? "signed"
                : state === "Returned"
                  ? "returned"
                  : state === "Awaiting signature"
                    ? "current"
                    : "waiting";
            return (
              <li key={id} className={"is-" + tone}>
                <span className="lb-approval-step-number" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <strong>{actorName(id)}</strong>
                  <small>
                    {REVIEWERS.find((person) => person.id === id)?.role ===
                    "HoD"
                      ? "Head of Department"
                      : REVIEWERS.find((person) => person.id === id)?.role ||
                        "Approver"}
                    {decision?.at ? ` / ${formatDate(decision.at)}` : ""}
                  </small>
                  {decision?.remarks && (
                    <p className="lb-muted">{decision.remarks}</p>
                  )}
                </div>
                <span className="lb-approval-step-state">{state}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

/* ---------- LogbookConfirm.jsx ---------- */
/** Inline confirmation remains inside the current dialog's focus boundary. */
export function LogbookConfirm({
  title,
  children,
  onConfirm,
  onCancel,
  busy = false,
  confirmLabel = "Confirm",
}) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <section
      className="lb-alert lb-confirm"
      role="alert"
      tabIndex={-1}
      ref={ref}
    >
      <strong>{title}</strong>
      <div>{children}</div>
      <div className="lb-actions">
        <button
          type="button"
          className="lb-btn"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="lb-btn lb-primary"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? "Saving…" : confirmLabel}
        </button>
      </div>
    </section>
  );
}

/* ---------- LogbookDrawer.jsx ---------- */
/** Shared modal shell. Native dialog provides focus trapping and makes the app inert.
 * @param {{title:string, subtitle?:string, theme:string, onClose:Function, children:import('react').ReactNode, busy?:boolean, variant?:'drawer'|'form'|'approval'|'compact'}} props
 */
export function LogbookDrawer({
  title,
  subtitle,
  theme,
  onClose,
  children,
  busy = false,
  variant = "drawer",
}) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      requestAnimationFrame(() => {
        if (
          previous?.isConnected &&
          !previous.disabled &&
          !["BODY", "HTML"].includes(previous.tagName)
        )
          previous.focus();
        else {
          const fallback = document.querySelector(
            "dialog[open] button:not(:disabled), .lb-page h1",
          );
          if (fallback) {
            fallback.setAttribute("tabindex", "-1");
            fallback.focus();
          }
        }
      });
    };
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className={`logbook-scope lb-drawer${variant === "form" ? " is-entry-form" : variant === "approval" ? " is-approval" : variant === "compact" ? " is-compact-dialog" : ""}`}
      data-theme={theme}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!busy) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          if (!busy) onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="lb-drawer-panel">
        <header className="lb-drawer-head">
          <div>
            {!["approval", "compact"].includes(variant) && (
              <span className="lb-eyebrow">Logbook</span>
            )}
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            className="lb-icon-btn lb-drawer-close"
            aria-label={variant === "compact" ? "Close dialog" : "Close drawer"}
            disabled={busy}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

/* ---------- closeLogbookDrawer.js ---------- */
/** Animate the current drawer out before its owner removes it.
 * @param {Function} finish Called after the exit motion completes.
 */
export async function closeLogbookDrawer(finish) {
  const node = document.querySelector(".lb-drawer[open]");
  if (!node) {
    finish();
    return;
  }
  if (node.classList.contains("is-closing")) return;
  node.classList.add("is-closing");
  node.inert = true;
  await Promise.allSettled(
    node.getAnimations().map((animation) => animation.finished),
  );
  finish();
}

/* ---------- LogbookSignoff.jsx ---------- */
const statusLabel = (record) =>
  record.status === "Submitted"
    ? `Awaiting ${actorName(record.chain[record.step])}`
    : record.status;

/** Compact record links; full history and decisions live in the shared drawer. */
export function LogbookSignoff({
  records,
  actor,
  studentId,
  onChanged,
  entries = [],
  theme,
  workflow,
  onOpenLogbook,
  selectedKey,
  onSelect,
  empty = "No logbooks in this view.",
}) {
  const [localSelected, setLocalSelected] = useState(null);
  const selected = selectedKey === undefined ? localSelected : selectedKey;
  const setSelected = (value) => {
    setLocalSelected(value);
    onSelect?.(value);
  };
  const feedbackId = useId(),
    feedbackRef = useRef(null);
  const [feedbackError, setFeedbackError] = useState("");
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [leaveAction, setLeaveAction] = useState(null);
  const confirmationSnapshot = useRef(null),
    saving = useRef(false);
  const record =
    workflow?.signoffs?.[selected] ||
    records.find((item) => `${item.studentId}:${item.subject}` === selected);
  const submissionChain = record
    ? workflow
      ? chainFor(workflow, record.subject)
      : record.chain || []
    : [];
  const close = (after) => {
    if (busy) return;
    if (remarks.trim()) {
      setLeaveAction(() => () => {
        setRemarks("");
        setSelected(null);
        if (typeof after === "function") after();
      });
      return;
    }
    void closeLogbookDrawer(() => {
      setSelected(null);
      setRemarks("");
      setError("");
      setConfirm(false);
      if (typeof after === "function") after();
    });
  };
  const run = async (action) => {
    if (saving.current) return;
    if (action === "return" && !remarks.trim()) {
      setFeedbackError("Give a reason for returning the logbook.");
      feedbackRef.current?.focus();
      return;
    }
    setFeedbackError("");
    if (confirm !== action) {
      confirmationSnapshot.current = {
        expectedVersion: signoffVersion(record),
        ...(action === "submit" ? { expectedChain: [...submissionChain] } : {}),
      };
      setConfirm(action);
      return;
    }
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      await changeSignoff({
        studentId: record.studentId,
        subject: record.subject,
        actor,
        learnerId: studentId,
        action,
        remarks,
        ...confirmationSnapshot.current,
      });
      setRemarks("");
      setConfirm(false);
      setNotice("Logbook approval updated.");
      onChanged("Logbook approval updated.");
    } catch (failure) {
      setError(failure.message);
      setConfirm("");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  const rows = record
    ? entries.filter(
        (entry) =>
          belongsTo(entry, record.studentId) &&
          entry.subject === record.subject,
      )
    : [];
  const req = record ? requirementProgress(record.subject, rows) : [];
  const subject = SUBJECTS.find((item) => item.name === record?.subject);
  const skills = subject
    ? skillProgress(rows, subject).filter((skill) => skill.required > 0)
    : [];
  const eligibility = signoffEligibility(rows);
  const ready = record?.history?.find((event) => event.action === "ready");
  const mine =
    record?.status === "Submitted" && record.chain[record.step] === actor?.id;
  return (
    <div className="lb-signoff-list">
      {!records.length && <p className="lb-empty">{empty}</p>}
      {records.map((item) => (
        <button
          className="lb-signoff-row"
          key={`${item.studentId}:${item.subject}`}
          onClick={() => {
            setSelected(`${item.studentId}:${item.subject}`);
            setRemarks("");
            setFeedbackError("");
            setError("");
            setNotice("");
            setConfirm("");
            setLeaveAction(null);
          }}
        >
          <span className="lb-signoff-identity">
            <strong>
              {studentId ? "View approval details" : subjectLabel(item.subject)}
            </strong>
            {!studentId && (
              <small>
                {learnerName(item.studentId)} ·{" "}
                {learnerRegisterId(item.studentId)}
              </small>
            )}
          </span>
          <span className="lb-signoff-summary">
            <span
              className={
                "lb-status is-" +
                ({
                  Submitted: "pending",
                  Ready: "in-progress",
                  Completed: "approved",
                  Returned: "returned",
                }[item.status] || "not-started")
              }
            >
              {item.status === "Submitted" ? "In approval" : item.status}
            </span>
            <small>
              {item.status === "Ready"
                ? "Awaiting learner submission"
                : item.status === "Completed"
                  ? "Completed " + formatDate(item.completedAt)
                  : item.status === "Returned"
                    ? "Returned " +
                      formatDate(
                        item.history?.findLast(
                          (event) => event.action === "return",
                        )?.at,
                      )
                    : "Step " +
                      (item.step + 1) +
                      " of " +
                      item.chain.length +
                      " / Awaiting " +
                      actorName(item.chain[item.step])}
            </small>
          </span>
          <ChevronRight
            className="lb-signoff-chevron"
            size={18}
            aria-hidden="true"
          />
        </button>
      ))}
      {record && (
        <LogbookDrawer
          title="Logbook sign-off"
          variant="approval"
          theme={theme}
          onClose={close}
          busy={busy}
        >
          <div className="lb-drawer-body lb-approval-body">
            {notice && (
              <p role="status" className="lb-alert">
                {notice}
              </p>
            )}
            {leaveAction && (
              <LogbookConfirm
                title="Discard unsaved sign-off feedback?"
                onCancel={() => setLeaveAction(null)}
                onConfirm={() => {
                  leaveAction();
                  setLeaveAction(null);
                }}
                confirmLabel="Discard feedback"
              />
            )}
            {confirm && (
              <LogbookConfirm
                title={
                  confirm === "submit"
                    ? "Submit this subject logbook?"
                    : confirm === "return"
                      ? "Return this logbook to the student?"
                      : "Approve this sign-off?"
                }
                busy={busy}
                onCancel={() => setConfirm("")}
                onConfirm={() => run(confirm)}
                confirmLabel={
                  confirm === "submit"
                    ? "Confirm submission"
                    : "Confirm decision"
                }
              >
                <p>
                  {learnerName(record.studentId)} / {subjectLabel(record.subject, record.subjectName)}
                </p>
                <p>
                  {eligibility.approved} approved entries.{" "}
                  {confirm === "submit"
                    ? "Next approver: " + actorName(submissionChain[0]) + "."
                    : confirm === "approve"
                      ? "Your signature will advance the configured approval chain."
                      : remarks}
                </p>
              </LogbookConfirm>
            )}
            <section
              className="lb-approval-identity"
              aria-label="Student logbook"
            >
              <div className="lb-approval-identity-top">
                <span className="lb-eyebrow">{subjectLabel(record.subject, record.subjectName)} logbook</span>
                <span
                  className={
                    "lb-approval-status is-" + record.status.toLowerCase()
                  }
                >
                  {statusLabel(record)}
                </span>
              </div>
              <h3>{learnerName(record.studentId)}</h3>
              <p>
                Roll no. {learnerRegisterId(record.studentId)}
                {record.submittedAt && (
                  <> &middot; Submitted {formatDate(record.submittedAt)}</>
                )}
              </p>
              {ready && (
                <p>
                  Marked ready by {actorName(ready.actor)} &middot;{" "}
                  {formatDate(ready.at)}
                </p>
              )}
              {record.status === "Ready" && (
                <p>Ready for the learner to submit for final approval.</p>
              )}
            </section>
            {error && (
              <p className="lb-error" role="alert">
                {error}
              </p>
            )}
            <LogbookApprovalSummary
              record={record}
              chain={
                record.status === "Ready" ? submissionChain : record.chain || []
              }
              rows={rows}
              requirements={req}
              skills={skills}
            >
              {["Ready", "Returned", "Submitted"].includes(record.status) &&
                !eligibility.allowed && (
                  <div className="lb-approval-warning" role="status">
                    <TriangleAlert size={24} aria-hidden="true" />
                    <p>{eligibility.reason}</p>
                  </div>
                )}
              {record.status === "Returned" && (
                <div className="lb-approval-warning">
                  <TriangleAlert size={24} aria-hidden="true" />
                  <div>
                    <p>
                      Returned by{" "}
                      {actorName(
                        record.history?.findLast(
                          (event) => event.action === "return",
                        )?.actor,
                      )}
                      : {record.remarks}
                    </p>
                    <p>Resubmission restarts at the first approver.</p>
                  </div>
                </div>
              )}
            </LogbookApprovalSummary>
            {record.status === "Returned" && (
              <p className="lb-muted">
                Next submission: {submissionChain.map(actorName).join(" / ")}
              </p>
            )}
            {record.status === "Completed" && (
              <p className="lb-alert">
                Completed {formatDate(record.completedAt)}. This subject is
                sealed. Its signed records cannot be changed; notes and comments
                remain available.
              </p>
            )}
            {mine && (
              <section className="lb-approval-signature">
                <header>
                  <h3>Your signature</h3>
                  <span className="lb-approval-status is-current">
                    Your turn
                  </span>
                </header>
                <label className="lb-field">
                  Feedback
                  <textarea
                    ref={feedbackRef}
                    aria-invalid={Boolean(feedbackError)}
                    aria-describedby={feedbackError ? feedbackId : undefined}
                    maxLength={500}
                    rows={3}
                    disabled={busy}
                    value={remarks}
                    onChange={(event) => {
                      setRemarks(event.target.value);
                      setFeedbackError("");
                    }}
                  />
                  <small>Required when returning a logbook.</small>
                  {feedbackError && (
                    <span id={feedbackId} role="alert" className="lb-error">
                      {feedbackError}
                    </span>
                  )}
                </label>
                <div className="lb-actions">
                  <button
                    className="lb-btn"
                    disabled={busy}
                    onClick={() => run("return")}
                  >
                    Return logbook
                  </button>
                  <button
                    className="lb-btn lb-primary"
                    disabled={busy || eligibility.pending > 0}
                    onClick={() => run("approve")}
                  >
                    {busy ? "Saving..." : "Approve sign-off"}
                  </button>
                </div>
              </section>
            )}
            {onOpenLogbook && (
              <button
                className="lb-btn lb-approval-open"
                disabled={busy}
                onClick={() =>
                  close(() => onOpenLogbook(record.studentId, record.subject))
                }
              >
                <BookOpen size={18} aria-hidden="true" />
                Open student logbook
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            )}
            {req.length > 0 && (
              <details className="lb-approval-details">
                <summary>Logged category coverage</summary>
                <p className="lb-muted">
                  Includes pending and returned entries. This is separate from
                  approved attempts and certified skills. Faculty judgement
                  determines readiness.
                </p>
                {req.map((item) => (
                  <div className="lb-section-head" key={item.cat}>
                    <span>{item.label}</span>
                    <strong>
                      {item.count}/{item.required} {item.met ? "met" : "logged"}
                    </strong>
                  </div>
                ))}
              </details>
            )}
            <details className="lb-approval-details">
              <summary>Approval history ({record.history.length})</summary>
              {record.history.map((event, index) => (
                <p key={index} className="lb-muted">
                  {formatDate(event.at)} &middot; {actorName(event.actor)}{" "}
                  &middot; {event.action}
                  {event.remarks ? " / " + event.remarks : ""}
                </p>
              ))}
            </details>
          </div>
          <footer className="lb-drawer-foot">
            {studentId === record.studentId &&
              ["Ready", "Returned"].includes(record.status) && (
                <button
                  className="lb-btn lb-primary"
                  disabled={busy || !eligibility.allowed}
                  onClick={() => run("submit")}
                >
                  {busy
                    ? "Submitting..."
                    : confirm === "submit"
                      ? "Review submission confirmation"
                      : record.status === "Returned"
                        ? "Resubmit for final approval"
                        : "Submit for final approval"}
                </button>
              )}
            <button className="lb-btn" disabled={busy} onClick={close}>
              Done
            </button>
          </footer>
        </LogbookDrawer>
      )}
    </div>
  );
}

/** Subject-level learner approval details, also reached from dashboard tasks. */
export function StudentSubjectApproval({
  subject,
  studentId,
  entries,
  theme,
  onChanged,
  open = false,
  onOpenChange,
  notice,
}) {
  const [state, setState] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const value = await getLogbookWorkflow();
        if (active) {
          setState(value);
          setError("");
        }
      } catch (failure) {
        if (active) setError(failure.message);
      }
    };
    const storage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) void refresh();
    };
    void refresh();
    window.addEventListener("medsy-logbook-changed", refresh);
    window.addEventListener("storage", storage);
    return () => {
      active = false;
      window.removeEventListener("medsy-logbook-changed", refresh);
      window.removeEventListener("storage", storage);
    };
  }, []);
  const existing = state?.signoffs[`${studentId}:${subject}`];
  const record = existing
    ? { ...existing, chain: existing.chain || chainFor(state, subject) }
    : null;
  return (
    <section className="lb-subject-approval">
      <h3>Subject approval</h3>
      {notice && (
        <p className="lb-alert lb-subject-approval-notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="lb-error" role="alert">
          {error}
        </p>
      )}
      {!state && !error ? (
        <p role="status">Loading subject approval…</p>
      ) : record ? (
        <>
          {record.status !== "Submitted" && (
            <p className="lb-muted">
              {record.status === "Ready"
                ? "Next: submit this logbook for final approval."
                : record.status === "Returned"
                  ? "Review the feedback, complete corrections and resubmit."
                  : record.status === "Completed"
                    ? "Final approval complete. This subject is sealed."
                    : statusLabel(record)}
            </p>
          )}
          {record.status === "Returned" && (
            <p className="lb-alert">{record.remarks}</p>
          )}
          <LogbookSignoff
            selectedKey={open ? `${studentId}:${subject}` : null}
            onSelect={(value) => onOpenChange?.(Boolean(value))}
            records={[record]}
            workflow={state}
            studentId={studentId}
            entries={entries}
            theme={theme}
            onChanged={onChanged}
          />
        </>
      ) : (
        <p className="lb-muted">
          Faculty will mark this subject ready after reviewing your entries.
        </p>
      )}
    </section>
  );
}

/* ---------- LogbookPendingGroups.jsx ---------- */
/** Pending follow-up groups retain the existing entry renderer and URL-owned selection. */
export function LogbookPendingGroups({
  entries,
  group = "faculty",
  onGroup,
  renderEntries,
}) {
  const groups = new Map();
  for (const entry of [...entries].sort(
    (a, b) => waitingDays(b) - waitingDays(a),
  )) {
    const key =
      group === "subject"
        ? entry.subject
        : group === "faculty"
          ? facultyName(entry.faculty)
          : "All pending entries";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  return (
    <div className="lb-pending-groups">
      <div className="lb-actions" aria-label="Group pending entries">
        {[
          ["faculty", "By faculty"],
          ["subject", "By subject"],
          ["none", "All entries"],
        ].map(([value, label]) => (
          <button
            className={`lb-btn${group === value ? " lb-primary" : ""}`}
            aria-pressed={group === value}
            key={value}
            onClick={() => onGroup(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {[...groups].map(([label, rows]) => (
        <section key={label}>
          <div className="lb-section-head">
            <h3>{label}</h3>
            <span className="lb-muted">{rows.length} pending</span>
          </div>
          <p className="lb-muted">
            Oldest wait: {waitingDays(rows[0])} days · submitted{" "}
            {formatDate(rows[0].submittedAt || rows[0].date)}
            {rows.some((entry) => waitingDays(entry) > 14)
              ? ` · ${rows.filter((entry) => waitingDays(entry) > 14).length} over 14 days`
              : ""}
          </p>
          {renderEntries(rows)}
        </section>
      ))}
      {!entries.length && (
        <p className="lb-empty">No pending entries match these filters.</p>
      )}
    </div>
  );
}

/* ---------- LogbookCommentBadge.jsx ---------- */
/** Unread comments for the current account and attachment indicator.
 * @param {{entry:Object,showAttachments?:boolean}} props
 */
export function LogbookCommentBadge({ entry, showAttachments = true }) {
  const { isUnread } = useLogbookCommentRead(entry.id);
  const comments = entry.extra?.comments || [];
  const count = comments.filter(isUnread).length;
  const attachments = showAttachments
    ? entry.extra?.attachments?.length || 0
    : 0;
  if (!comments.length && !attachments) return null;
  const label = count
    ? `${count} unread ${count === 1 ? "comment" : "comments"}`
    : `${comments.length} comments, all read`;
  const attachmentLabel = `${attachments} ${attachments === 1 ? "attachment" : "attachments"}`;
  return (
    <span className="lb-entry-indicators">
      {attachments > 0 && (
        <span
          className="lb-attachment-indicator"
          aria-label={attachmentLabel}
          title={attachmentLabel}
        >
          <Paperclip size={15} aria-hidden="true" />
        </span>
      )}
      {comments.length > 0 && (
        <span
          className="lb-chat-indicator"
          data-unread={count > 0 ? "true" : undefined}
          aria-label={label}
          title={label}
        >
          <MessageSquare size={15} aria-hidden="true" />
          {count > 0 && (
            <span className="lb-comment-count" aria-hidden="true">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/* ---------- LogbookPagination.jsx ---------- */
/** Progressive rendering; the full result count remains visible and filtering precedes slicing. */
export function LogbookPagination({ count, limit, onMore }) {
  return count > limit ? (
    <div className="lb-pagination">
      <span role="status">
        Showing {limit} of {count}
      </span>
      <button className="lb-btn" type="button" onClick={onMore}>
        Show 25 more
      </button>
    </div>
  ) : null;
}

/* ---------- logbookCategoryIcons.js ---------- */
export const CATEGORY_ICONS = {
  all: LayoutGrid,
  drafts: FilePenLine,
  skill: ClipboardCheck,
  cert: ShieldCheck,
  simulation: Monitor,
  proc: Activity,
  ece: Stethoscope,
  aetcom: MessageSquare,
  vertical: ArrowUpDown,
  horizontal: ArrowLeftRight,
  sdl: BookOpen,
  sgt: Users,
  journal: Newspaper,
  practical: FlaskConical,
  ccp: Monitor,
  clerkship: BriefcaseMedical,
  emergency: HeartPulse,
  museum: Microscope,
  obg: HeartPulse,
  imm: Baby,
  pm: ClipboardCheck,
  fap: House,
  fvs: MapPin,
  chs: Users,
  pharm: Pill,
  ach: Award,
  community: MapPin,
};

/* ---------- LogbookPhotoPicker.jsx ---------- */
/** Styled photo upload area: click/tap to browse, or drag photos onto it on desktop.
 * @param {{count:number,max:number,busy?:boolean,onFiles:Function}} props
 */
export function LogbookPhotoPicker({ count, max, busy = false, onFiles }) {
  const [dragging, setDragging] = useState(false);
  const inputId = useId();
  const hintId = useId();
  const full = count >= max;
  const disabled = full || busy;
  const take = (list) => {
    const files = Array.from(list || []);
    if (files.length) onFiles(files);
  };
  return (
    <label
      htmlFor={inputId}
      className={`lb-photo-picker${dragging ? " is-dragging" : ""}${disabled ? " is-disabled" : ""}`}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) take(event.dataTransfer.files);
      }}
    >
      <input
        id={inputId}
        className="lb-photo-input"
        name="attachments"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled}
        aria-describedby={hintId}
        onChange={(event) => {
          take(event.target.files);
          event.target.value = "";
        }}
      />
      <span className="lb-photo-icon" aria-hidden="true">
        {busy ? <LoaderCircle size={20} className="lb-spin" /> : <ImagePlus size={20} />}
      </span>
      <span className="lb-photo-copy">
        <strong>
          {full
            ? "Photo limit reached"
            : busy
              ? "Preparing photos…"
              : (
                <>
                  <span className="lb-photo-desktop">Drag photos here or </span>
                  <span className="lb-photo-link">
                    <span className="lb-photo-desktop">browse</span>
                    <span className="lb-photo-mobile">Tap to add photos</span>
                  </span>
                </>
              )}
        </strong>
        <small id={hintId}>
          {full
            ? `Remove a photo to add another (max ${max}).`
            : `JPG, PNG or WebP · up to ${max - count} more · larger photos are resized to 300 KB`}
        </small>
      </span>
    </label>
  );
}

/* ---------- LogbookCategoryMenu.jsx ---------- */
const MENU_LABELS = {
  ece: "ECE",
  sdl: "SDL",
  sgt: "Small group teaching",
  obg: "Labour & antenatal",
  imm: "Immunisation",
  pm: "Postmortem / MLC",
  fap: "Family adoption",
  chs: "Community health",
  pharm: "Prescription review",
  ach: "Achievements",
};
const menuLabel = (item) => MENU_LABELS[item.id] || item.shortName || item.name;

/** Styled single-choice dropdown used across the Logbook in place of native <select>.
 * Options: { value, label, icon?, count? }.
 * @param {{value:string,options:Object[],onChange:Function,label:string,className?:string}} props
 */
export function LogbookSelect({ value, options, onChange, label, className = "" }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const listId = useId();
  const current = options.find((item) => item.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => {
      if (wrap.current && !wrap.current.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    wrap.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className={`lb-select ${className}`.trim()} ref={wrap}>
      <button
        type="button"
        className="lb-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${current?.label ?? ""}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span>
          {current?.label}
          {current?.count !== undefined ? ` (${current.count})` : ""}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <ul id={listId} className="lb-select-list" role="listbox" aria-label={label}>
          {options.map((item) => {
            const Icon = item.icon;
            const selected = item.value === value;
            return (
              <li key={item.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={item.count === 0 ? "is-empty" : undefined}
                  onClick={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                >
                  {Icon && <Icon size={16} aria-hidden="true" className="lb-select-icon" />}
                  <span>{item.label}</span>
                  {item.count !== undefined && <small>{item.count}</small>}
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="lb-select-check"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Shared category filters. Options contain id, name, optional shortName and count.
 * @param {{options:Object[],value:string,onChange:Function}} props
 */
export function LogbookCategoryMenu({ options, value, onChange }) {
  return (
    <>
      <div className="lb-category-mobile">
        <span>Log Categories</span>
        <LogbookSelect
          label="Log Categories"
          value={value}
          onChange={onChange}
          options={options.map((item) => ({
            value: item.id,
            label: menuLabel(item),
            count: item.count,
            icon: CATEGORY_ICONS[item.id] || BookOpen,
          }))}
        />
      </div>
      <aside className="lb-category-sidebar" aria-label="Log Categories">
        <h3>Log Categories</h3>
        <nav>
          {options.map((item) => {
            const CategoryIcon = CATEGORY_ICONS[item.id] || BookOpen;
            return (
              <button
                type="button"
                key={item.id}
                title={item.name}
                aria-label={item.name + ", " + item.count + " entries"}
                aria-current={value === item.id ? "true" : undefined}
                onClick={() => onChange(item.id)}
              >
                <CategoryIcon size={18} aria-hidden="true" />
                <span>{menuLabel(item)}</span>
                <small>{item.count}</small>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

/* ---------- LogbookViews.jsx ---------- */
/** Presentational collection: all record data and navigation callbacks come from the page. */
export function EntryList({ entries, onOpen, empty = "No entries here yet." }) {
  const [limit, setLimit] = useState(25);
  return entries.length ? (
    <div className="lb-entry-list">
      {entries.slice(0, limit).map((entry) => (
        <button
          className="lb-entry-row"
          key={entry.id}
          onClick={() => onOpen(entry.id)}
        >
          <span
            className={`lb-entry-icon is-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            <BookOpen size={18} />
          </span>
          <span className="lb-entry-copy">
            <span className="lb-title-with-indicators">
              <strong>{entryTitle(entry)}</strong>
              <LogbookCommentBadge entry={entry} />
            </span>
            <small>
              {entry.values.competency ? `${entry.values.competency} · ` : ""}
              {subjectLabel(entry.subject, entry.subjectName)} · {facultyName(entry.faculty)}
            </small>
          </span>
          <span className="lb-entry-meta">
            {entry.attemptNumber && (
              <small>Attempt {entry.attemptNumber}</small>
            )}
            <span
              className={`lb-status is-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
            >
              {entry.status}
            </span>
            <small>{formatDate(entry.date)}</small>
          </span>
          <ChevronRight size={16} />
        </button>
      ))}
      <LogbookPagination
        count={entries.length}
        limit={limit}
        onMore={() => setLimit((value) => value + 25)}
      />
    </div>
  ) : (
    <div className="lb-empty">
      <BookOpen size={26} />
      <p>{empty}</p>
    </div>
  );
}
export function SearchView({
  entries,
  onOpen,
  view = {},
  onFilter,
  signoffs = [],
  onSubject,
}) {
  const {
    query = "",
    status = "",
    category = "all",
    subject = "",
    range = "all",
    sort = "recent",
  } = view;
  const matches = searchEntries(logbookActivityRows(entries), query).filter(
    (entry) =>
      (!subject || entry.subject === subject) &&
      (range === "all" || inLastDays(entry.date, Number(range))) &&
      (!status ||
        (status === "Logged entries"
          ? isLoggedEntry(entry)
          : status === "Needs action"
            ? !entrySubjectLocked(entry, signoffs) &&
              (["Draft", "To do"].includes(entry.status) ||
                (awaitingRemedial(entry, entries) &&
                  !entries.some(
                    (child) =>
                      matchesRemedial(entry, child) && child.status === "Draft",
                  )))
            : entry.status === status)),
  );
  const options = [
    { id: "all", name: "All entries", count: matches.length },
    ...CATEGORIES.filter(
      (item) => !item.legacy || entries.some((entry) => entry.cat === item.id),
    ).map((item) => ({
      ...item,
      count: matches.filter((entry) => entry.cat === item.id).length,
    })),
  ];
  const results = matches
    .filter((entry) => category === "all" || entry.cat === category)
    .sort(
      (a, b) =>
        (sort === "oldest"
          ? a.date.localeCompare(b.date)
          : sort === "date"
            ? b.date.localeCompare(a.date)
            : latestEntryEvent(b).localeCompare(latestEntryEvent(a))) ||
        a.id.localeCompare(b.id),
    );
  const clear = () =>
    onFilter({
      query: "",
      status: "",
      category: "all",
      subject: "",
      range: "all",
      sort: "recent",
    });
  return (
    <div className="lb-search-view">
      <section
        className="lb-card lb-filter-toolbar"
        aria-label="Logbook search and filters"
      >
        <div className="lb-field lb-toolbar-search">
          <span>Search</span>
          <label className="lb-search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search logbook entries"
              placeholder="Search competency, topic, faculty or feedback"
              value={query}
              onChange={(event) => onFilter({ query: event.target.value })}
            />
          </label>
        </div>
        <div className="lb-field">
          <span>Status</span>
          <LogbookSelect
            label="Status"
            value={status}
            onChange={(value) => onFilter({ status: value })}
            options={[
              { value: "", label: "All statuses" },
              ...[
                "Logged entries",
                "Needs action",
                "To do",
                "Awaiting evaluation",
                "Completed",
                "Repeat",
                "Remedial",
                "Draft",
                "Pending",
                "Approved",
                "Returned",
              ].map((value) => ({ value, label: value })),
            ]}
          />
        </div>
        <div className="lb-field">
          <span>Subject</span>
          <LogbookSelect
            label="Subject"
            value={subject}
            onChange={(value) => onFilter({ subject: value })}
            options={[
              { value: "", label: "All subjects" },
              ...SUBJECTS.map((item) => ({ value: item.name, label: item.label })),
            ]}
          />
        </div>
        <div className="lb-field">
          <span>Activity date</span>
          <LogbookSelect
            label="Activity date"
            value={range}
            onChange={(value) => onFilter({ range: value })}
            options={[
              { value: "all", label: "All dates" },
              { value: "7", label: "Last 7 calendar days" },
              { value: "30", label: "Last 30 calendar days" },
            ]}
          />
        </div>
        <div className="lb-field">
          <span>Sort</span>
          <LogbookSelect
            label="Sort"
            value={sort}
            onChange={(value) => onFilter({ sort: value })}
            options={[
              { value: "recent", label: "Recent activity" },
              { value: "date", label: "Newest activity date" },
              { value: "oldest", label: "Oldest activity date" },
            ]}
          />
        </div>
        <button className="lb-btn lb-clear-filters" onClick={clear}>
          Clear filters
        </button>
      </section>
      <div className="lb-all-entries">
        <LogbookCategoryMenu
          options={options}
          value={category}
          onChange={(category) => onFilter({ category })}
        />
        <section className="lb-card lb-all-entry-results">
          {status === "Needs action" &&
            signoffs
              .filter(
                (record) =>
                  ["Ready", "Returned"].includes(record.status) &&
                  (!subject || record.subject === subject) &&
                  (!query ||
                    record.subject.toLowerCase().includes(query.toLowerCase())),
              )
              .map((record) => (
                <button
                  className="lb-signoff-row"
                  key={record.subject}
                  onClick={() => onSubject(record.subject)}
                >
                  <strong>{subjectLabel(record.subject, record.subjectName)}</strong>
                  <span>Subject approval · {record.status}</span>
                  <span>Review final submission</span>
                </button>
              ))}
          <p className="lb-muted" aria-live="polite">
            {results.length} individual entries found
          </p>
          <>
            {status === "Pending" ? (
              <LogbookPendingGroups
                entries={results}
                group={view.group || "faculty"}
                onGroup={(group) => onFilter({ group })}
                renderEntries={(rows) => (
                  <EntryList entries={rows} onOpen={onOpen} />
                )}
              />
            ) : (
              <EntryList
                key={[query, status, subject, category, range, sort].join(":")}
                entries={results}
                onOpen={onOpen}
                empty="No matching entries. Clear filters to see all records."
              />
            )}
          </>
        </section>
      </div>
    </div>
  );
}
export function ProfileView({ entries, identity, onReset, busy }) {
  const [confirm, setConfirm] = useState(false);
  const profile =
    (identity.id || identity.registerId) === STUDENT.registerId
      ? { ...STUDENT, ...identity }
      : identity;
  return (
    <div className="lb-stack">
      <section className="lb-card lb-profile">
        <span className="lb-profile-avatar" aria-hidden="true">
          {(identity?.name || "")
            .split(" ")
            .map((part) => part[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div>
          <span className="lb-eyebrow">Student profile</span>
          <h2>{identity?.name}</h2>
          <p>
            {[identity?.registerId, profile.programme, profile.batch && `Batch ${profile.batch}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {profile.posting && (
            <p className="lb-muted">
              {`${profile.posting} posting`}
              {profile.postingEnd
                ? ` · ends ${formatDate(profile.postingEnd)}`
                : ""}
            </p>
          )}
        </div>
      </section>
      <div className="lb-metrics">
        {["Approved", "Pending", "Returned"].map((status) => (
          <div className="lb-metric" key={status}>
            <span>{status} entries</span>
            <strong>
              {entries.filter((entry) => entry.status === status).length}
            </strong>
          </div>
        ))}
      </div>
      <section className="lb-card">
        <h2>Faculty interactions</h2>
        <p className="lb-muted">
          Submitted entries grouped by their verifying faculty.
        </p>
        {[
          ...new Set(
            entries
              .filter((entry) => entry.faculty && entry.status !== "Draft")
              .map((entry) => entry.faculty),
          ),
        ].map((id) => (
          <div className="lb-profile-row" key={id}>
            <span>{facultyName(id)}</span>
            <strong className="lb-mono">
              {
                entries.filter(
                  (entry) => entry.faculty === id && entry.status !== "Draft",
                ).length
              }{" "}
              entries
            </strong>
          </div>
        ))}
      </section>
      <section className="lb-card">
        <h2>Reset sample Logbook</h2>
        <p className="lb-muted">
          Restore your sample records and remove your entry changes and final
          approvals from this browser. Other students and approval-chain
          settings are kept.
        </p>
        {confirm ? (
          <div className="lb-actions" role="alert">
            <strong>
              Reset entries and final approvals for this student? Other students
              will be kept.
            </strong>
            <button
              className="lb-btn"
              disabled={busy}
              onClick={() => setConfirm(false)}
            >
              Cancel
            </button>
            <button
              className="lb-btn"
              disabled={busy}
              onClick={async () => {
                await onReset();
                setConfirm(false);
              }}
            >
              {busy ? "Resetting…" : "Confirm reset"}
            </button>
          </div>
        ) : (
          <button className="lb-btn" onClick={() => setConfirm(true)}>
            Reset Logbook data
          </button>
        )}
      </section>
    </div>
  );
}

/* ---------- LogbookSubjectDetail.jsx ---------- */
const SUBJECT_ICONS = {
  AN: Bone,
  PY: Activity,
  BI: FlaskConical,
  PA: Microscope,
  MI: Microscope,
  PH: FlaskConical,
};

/** Subject workspace with category-grouped entries and responsive navigation.
 * @param {{subject:Object,entries:Object[],onOpen:Function,onNew:Function}} props
 */
export function LogbookSubjectDetail({
  subject,
  entries,
  onOpen,
  onNew,
  onRemedial,
  studentId,
  workflow,
  theme,
  onChanged,
  view = {},
  onFilter,
}) {
  const writeBlock = subjectWriteBlock(workflow, studentId, subject.name);
  const SubjectIcon =
    SUBJECT_ICONS[subject.code] ||
    (subject.phase === "Phase III" ? Stethoscope : BookOpen);
  const selectedCategory = view.category || "all";
  const query = view.query || "";
  const setSelection = (category) => onFilter({ category });
  const setQuery = (query) => onFilter({ query });
  const subjectEntries = logbookActivityRows(entries).filter(
    (entry) => entry.subject === subject.name,
  );
  const skills = skillProgress(entries, subject);
  const progress = subjectProgress(entries, subject);
  const categories = CATEGORIES.filter(
    (item) =>
      subject.categories.includes(item.id) ||
      subjectEntries.some((entry) => entry.cat === item.id),
  );
  const options = [
    { id: "all", name: "All entries", count: subjectEntries.length },
    {
      id: "drafts",
      name: "Drafts",
      count: subjectEntries.filter((entry) => entry.status === "Draft").length,
    },
    ...categories.map((item) => ({
      ...item,
      count: subjectEntries.filter((entry) => entry.cat === item.id).length,
    })),
  ];
  const selection = options.some((item) => item.id === selectedCategory)
    ? selectedCategory
    : "all";
  const results = searchEntries(
    subjectEntries.filter(
      (entry) =>
        selection === "all" ||
        (selection === "drafts"
          ? entry.status === "Draft"
          : entry.cat === selection),
    ),
    query,
  );
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visibleSkills =
    selection === "drafts"
      ? []
      : skills.filter((skill) =>
          terms.every((term) =>
            [skill.code, skill.name, subjectLabel(subject.name)]
              .join(" ")
              .toLowerCase()
              .includes(term),
          ),
        );
  const groupIds = [
    ...new Set([
      ...categories.map((item) => item.id),
      ...results.map((entry) => entry.cat),
    ]),
  ];
  const groups = groupIds
    .map((id) => ({
      id,
      name: categories.find((item) => item.id === id)?.name || "Other entries",
      entries: results.filter((entry) => entry.cat === id),
      showSkills:
        id === "cert" &&
        ["all", "cert"].includes(selection) &&
        visibleSkills.length > 0,
    }))
    .filter((item) => item.entries.length || item.showSkills);
  return (
    <div className="lb-subject-workspace">
      <header className="lb-detail-header">
        {progress.required ? (
          <span className="lb-detail-progress-icon">
            <SubjectIcon size={20} aria-hidden="true" />
            <svg
              className="lb-detail-progress-ring"
              viewBox="0 0 48 48"
              role="img"
              aria-label={progress.percent + "% of required attempts approved"}
            >
              <circle className="lb-detail-ring-track" cx="24" cy="24" r="20" />
              <circle
                className="lb-detail-ring-value"
                cx="24"
                cy="24"
                r="20"
                pathLength="100"
                strokeDasharray={progress.percent + " 100"}
                transform="rotate(-90 24 24)"
              />
            </svg>
          </span>
        ) : (
          <span className="lb-detail-icon">
            <SubjectIcon size={22} aria-hidden="true" />
          </span>
        )}
        <div className="lb-detail-title">
          <div className="lb-detail-subject-copy">
            <div>
              <h2>{subjectLabel(subject.name)}</h2>
              <span>
                {subject.phase} / {subject.subtitle}
              </span>
            </div>
            <small>
              {progress.required ? (
                <>
                  <strong>
                    {progress.approved}/{progress.required}
                  </strong>{" "}
                  attempts approved
                </>
              ) : (
                "Requirements not configured"
              )}
            </small>
          </div>
          {progress.required > 0 && (
            <span
              className="lb-detail-percent"
              aria-label={`${progress.percent}% of required attempts approved`}
            >
              {progress.percent}%
            </span>
          )}
        </div>
        <label className="lb-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search subject entries"
            placeholder="Search entries"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </header>
      <StudentSubjectApproval
        notice={writeBlock}
        open={view.approval === "open"}
        onOpenChange={(open) => onFilter({ approval: open ? "open" : "" })}
        subject={subject.name}
        studentId={studentId}
        entries={entries}
        theme={theme}
        onChanged={onChanged}
      />
      <div className="lb-detail-columns">
        <LogbookCategoryMenu
          options={options}
          value={selection}
          onChange={setSelection}
        />
        <div className="lb-detail-groups" aria-live="polite">
          {groups.map((group) => {
            const CategoryIcon = CATEGORY_ICONS[group.id] || BookOpen;
            return (
              <section className="lb-detail-panel" key={group.id}>
                <header className="lb-detail-category-heading">
                  <span className="lb-detail-category-icon">
                    <CategoryIcon size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{group.name}</h3>
                    <p>
                      {group.showSkills && (
                        <>
                          <span>{visibleSkills.length}</span>{" "}
                          {visibleSkills.length === 1 ? "skill" : "skills"}{" "}
                          /{" "}
                        </>
                      )}
                      <span>{group.entries.length}</span>{" "}
                      {group.entries.length === 1 ? "entry" : "entries"}
                    </p>
                  </div>
                </header>
                {group.showSkills && (
                  <div className="lb-detail-certification">
                    <div className="lb-detail-skills">
                      {visibleSkills.map((skill) => {
                        const linkedSkill = entries
                          .filter(
                            (entry) =>
                              entry.source === "skills" &&
                              entry.subject === subject.name &&
                              entry.values.competency === skill.code,
                          )
                          .sort((a, b) => b.attemptNumber - a.attemptNumber)[0];
                        const remedial = skill.attempts.find((entry) =>
                          awaitingRemedial(entry, entries),
                        );
                        const status = remedial
                          ? "Remedial due"
                          : !skill.required
                            ? "Target not configured"
                            : skill.complete
                              ? "Certified"
                              : skill.attempts.some(
                                    (entry) => entry.status !== "Draft",
                                  )
                                ? "In progress"
                                : "Not started";
                        return (
                          <div className="lb-detail-skill" key={skill.code}>
                            <span className="lb-detail-skill-icon">
                              <BookOpen size={18} aria-hidden="true" />
                            </span>
                            <div className="lb-detail-skill-name">
                              <strong>{skill.name}</strong>
                              <span className="lb-code">{skill.code}</span>
                            </div>
                            <span className="lb-detail-attempts">
                              <strong>
                                {skill.approved}/{skill.required || "—"}
                              </strong>
                              <small>
                                {skill.required
                                  ? "Approved / required"
                                  : "Target not configured"}
                              </small>
                            </span>
                            <span
                              className={`lb-status ${"is-" + status.toLowerCase().replaceAll(" ", "-")}`}
                            >
                              {status}
                            </span>
                            <button
                              type="button"
                              className="lb-btn"
                              disabled={Boolean(writeBlock)}
                              aria-label={`${remedial ? "Continue remedial" : "Log attempt"} for ${skill.code}`}
                              onClick={() =>
                                linkedSkill
                                  ? onOpen(linkedSkill.id)
                                  : remedial
                                    ? onRemedial(remedial)
                                    : onNew(subject.name, "cert", skill)
                              }
                            >
                              {linkedSkill
                                ? "View skill activity"
                                : remedial
                                  ? "Continue remedial"
                                  : "Log attempt"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {group.entries.length > 0 && (
                  <EntryList entries={group.entries} onOpen={onOpen} />
                )}
              </section>
            );
          })}
          {!groups.length && (
            <section className="lb-detail-panel lb-empty">
              <BookOpen size={24} aria-hidden="true" />
              <p>
                {query
                  ? "No matching entries or skills."
                  : "No entries in this category yet."}
              </p>
              {!query && (
                <button
                  type="button"
                  className="lb-btn"
                  disabled={Boolean(writeBlock)}
                  onClick={() =>
                    onNew(
                      subject.name,
                      selection === "all" || selection === "drafts"
                        ? ""
                        : selection,
                    )
                  }
                >
                  Create entry
                </button>
              )}
              {query && (
                <button
                  type="button"
                  className="lb-btn"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </button>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- LogbookSubjectCard.jsx ---------- */
const SUBJECT_CARD_ICONS = {
  AN: Bone,
  PY: Activity,
  BI: FlaskConical,
  PA: Microscope,
  MI: Microscope,
  PH: FlaskConical,
};

/** Shared subject card for the catalogue and overview. Counts exclude drafts.
 * @param {{subject:Object,entries:Object[],onSubject:Function,progress?:Object,progressDescription?:string}} props
 */
export function LogbookSubjectCard({
  subject,
  summary,
  approval,
  entries,
  onSubject,
  progress: suppliedProgress,
  progressDescription,
}) {
  const SubjectIcon =
    SUBJECT_CARD_ICONS[subject.code] ||
    (subject.phase === "Phase III" ? Stethoscope : BookOpen);
  const progress = suppliedProgress || subjectProgress(entries, subject);
  const count = entries.filter(
    (entry) => entry.subject === subject.name && isLoggedEntry(entry),
  ).length;
  return (
    <button
      type="button"
      className="lb-subject-tile"
      data-tone={SUBJECTS.findIndex((item) => item.name === subject.name) % 5}
      key={subject.name}
      onClick={() => onSubject(subject.name)}
    >
      <span
        className={
          "lb-subject-icon" + (progress.required ? " has-progress" : "")
        }
      >
        {progress.required > 0 && (
          <svg
            className="lb-subject-ring"
            viewBox="0 0 44 44"
            role="img"
            aria-label={
              progress.approved +
              " of " +
              progress.required +
              " required attempts approved"
            }
          >
            <circle className="lb-subject-ring-track" cx="22" cy="22" r="19" />
            <circle
              className="lb-subject-ring-value"
              cx="22"
              cy="22"
              r="19"
              pathLength="100"
              strokeDasharray={progress.percent + " 100"}
              transform="rotate(-90 22 22)"
            />
          </svg>
        )}
        <SubjectIcon size={18} aria-hidden="true" />
      </span>
      <span className="lb-subject-tile-copy">
        <strong title={subject.label}>{subject.label}</strong>
        <small>
          {count} {count === 1 ? "entry" : "entries"} logged
        </small>
        {summary && (
          <>
            {summary.own && <small>Your department</small>}
            <small>
              {summary.students}{" "}
              {summary.students === 1 ? "student" : "students"} &middot;{" "}
              {summary.pending} pending
            </small>
            <small>
              {summary.returned} returned &middot; {summary.todo} to do
            </small>
          </>
        )}
        {approval && (
          <small className="lb-subject-approval-meta">
            {approval.status === "Submitted"
              ? `Awaiting ${actorName(approval.chain?.[approval.step])}`
              : approval.status === "Ready"
                ? "Ready to submit for final approval"
                : approval.status === "Returned"
                  ? "Returned · fix and resubmit"
                  : `Signed off ${formatDate(approval.completedAt)}`}
          </small>
        )}
      </span>
      <ChevronRight size={16} aria-hidden="true" />
      <span className="lb-subject-tile-progress" title={progressDescription}>
        {progress.required ? (
          <>
            <span>
              <span className="lb-subject-progress-label">
                <CheckCircle2 size={14} aria-hidden="true" />
                Approved attempts
              </span>
              <strong>
                {progress.approved}/{progress.required}
              </strong>
            </span>
          </>
        ) : (
          <span className="lb-subject-unconfigured">
            <Info size={14} aria-hidden="true" />
            Requirements not configured
          </span>
        )}
      </span>
    </button>
  );
}

/* ---------- LogbookSubjects.jsx ---------- */
/** Subject catalogue grouped by phase. Counts exclude drafts; progress uses approved required attempts.
 * @param {{entries:Object[],onSubject:Function,getProgress?:Function,progressDescription?:string}} props
 */
export function LogbookSubjects({
  entries,
  workflow,
  studentId,
  onSubject,
  getProgress,
  progressDescription,
  getSubjectSummary,
}) {
  const phases = [...new Set(SUBJECTS.map((subject) => subject.phase))].filter(
    (phase) => phase && phase !== "Skills",
  );
  return (
    <div className="lb-subjects-compact">
      {phases.map((item) => {
        const subjects = SUBJECTS.filter((subject) => subject.phase === item);
        return (
          subjects.length > 0 && (
            <section key={item} className="lb-subject-phase">
              <div className="lb-subject-phase-heading">
                <h2>{item}</h2>
                <span className="lb-subject-phase-description">
                  {subjects[0].subtitle}
                </span>
                <span className="lb-subject-phase-badge">
                  <strong>{subjects.length}</strong>{" "}
                  {subjects.length === 1 ? "subject" : "subjects"}
                </span>
              </div>
              <div className="lb-subject-tiles">
                {subjects.map((subject) => (
                  <LogbookSubjectCard
                    key={subject.name}
                    subject={subject}
                    summary={getSubjectSummary?.(subject)}
                    approval={
                      workflow?.signoffs?.[`${studentId}:${subject.name}`]
                    }
                    entries={entries}
                    onSubject={onSubject}
                    progress={getProgress?.(subject)}
                    progressDescription={progressDescription}
                  />
                ))}
              </div>
            </section>
          )
        );
      })}
    </div>
  );
}

/* ---------- LogbookInsights.jsx ---------- */
/** Actionable insights inside the existing overview; sample schedules are explicitly identified. */
export function LogbookInsights({ entries, identity, onNavigate, onSubject }) {
  const sample = (identity.id || identity.registerId) === "MC2568";
  const data = logbookInsights(
    entries,
    identity.postings || (sample ? SAMPLE_POSTINGS : []),
  );
  const unknown = data.skills.filter((skill) => !skill.required).length;
  const remedial = entries.filter(
    (entry) => isGraded(entry) && awaitingRemedial(entry, entries),
  ).length;
  return (
    <section className="lb-overview-panel lb-learning-insights">
      <h2>Learning progress and follow-up</h2>
      <div className="lb-insight-grid">
        <button
          className="lb-insight"
          onClick={() => onNavigate("search", undefined, "Pending")}
        >
          <strong>{data.aged} over 14 days</strong>
          <span>
            {data.pending} waiting on faculty · oldest {data.oldest} days
          </span>
        </button>
        <button className="lb-insight" onClick={() => onNavigate("subjects")}>
          <strong>
            {data.skills.filter((skill) => skill.complete).length}/
            {data.skills.length} started skills certified
          </strong>
          <span>
            {remedial} returned attempts need follow-up
            {unknown ? ` · ${unknown} targets not configured` : ""}
          </span>
        </button>
        <button className="lb-insight" onClick={() => onNavigate("subjects")}>
          <strong>{data.unstarted.length} requirements not started</strong>
          <span>
            In subjects with submitted work · {data.week} entries submitted in
            the last 7 days
          </span>
        </button>
        {data.posting ? (
          <button
            className="lb-insight"
            onClick={() => onSubject(data.posting.subject)}
          >
            <strong>
              {data.posting.subject} · {data.posting.days}{" "}
              {data.posting.days === 1 ? "day" : "days"} left
            </strong>
            <span>
              {data.posting.outstanding} category records outstanding · ends{" "}
              {data.posting.end}
              {sample && !identity.postings ? " · sample schedule" : ""}
            </span>
          </button>
        ) : (
          <div className="lb-insight">
            <strong>Posting schedule not configured</strong>
            <span>
              No upcoming posting dates are available for this learner.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- LogbookDashboard.jsx ---------- */
/** Compact learner overview. All actions use the page's existing navigation and entry flows.
 * @param {{entries:Object[],onNavigate:Function,onOpen:Function,onSubject:Function,onEdit:Function,onRemedial:Function}} props
 */
export function LogbookDashboard({
  entries,
  identity,
  onNavigate,
  onOpen,
  onSubject,
  onEdit,
  onRemedial,
  signoffs = [],
}) {
  const [highlight, setHighlight] = useState(null);
  const counts = ["Approved", "Pending", "Returned"].map((status) => ({
    status,
    count: entries.filter((entry) => entry.status === status).length,
  }));
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const available = entries.filter(
    (entry) => !entrySubjectLocked(entry, signoffs),
  );
  const drafts = available.filter((entry) => entry.status === "Draft");
  const remedials = available.filter(
    (entry) =>
      awaitingRemedial(entry, entries) &&
      !drafts.some((draft) => matchesRemedial(entry, draft)),
  );
  const finalTasks = signoffs.filter((record) =>
    ["Ready", "Returned"].includes(record.status),
  );
  const tasks = available
    .filter((entry) => entry.status === "To do")
    .sort((a, b) =>
      (a.assignment?.due || "9999").localeCompare(b.assignment?.due || "9999"),
    );
  const actions = [...remedials, ...tasks, ...drafts].slice(0, 5);
  const metrics = [
    {
      label: "Total entries",
      value: entries.filter(isLoggedEntry).length,
      icon: BookOpen,
    },
    { label: "Pending approval", value: counts[1].count, icon: Clock3 },
    { label: "Approved", value: counts[0].count, icon: CheckCircle2 },
    {
      label: "Needs action",
      value:
        tasks.length + drafts.length + remedials.length + finalTasks.length,
      icon: FilePenLine,
    },
  ];
  const recent = logbookActivityRows(entries)
    .sort((a, b) => latestEntryEvent(b).localeCompare(latestEntryEvent(a)))
    .slice(0, 5);
  const subjects = SUBJECTS.map((subject) => ({
    ...subject,
    count: entries.filter(
      (entry) => entry.subject === subject.name && isLoggedEntry(entry),
    ).length,
  }))
    .filter((subject) => subject.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const statusAction = (status) => onNavigate("search", undefined, status);
  const focusStatus = (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const buttons = [
      ...event.currentTarget.parentElement.querySelectorAll("button"),
    ];
    buttons[
      (buttons.indexOf(event.currentTarget) +
        (event.key === "ArrowRight" ? 1 : buttons.length - 1)) %
        buttons.length
    ]?.focus();
  };
  return (
    <div className="lb-overview">
      <div className="lb-summary-strip" aria-label="Logbook summary">
        {metrics.map(({ label, value, icon }, index) => {
          const MetricIcon = icon;
          return (
            <button
              onClick={() =>
                onNavigate(
                  "search",
                  undefined,
                  ["Logged entries", "Pending", "Approved", "Needs action"][
                    index
                  ],
                )
              }
              className={`lb-summary-item my-skills-metric-card ${["is-assigned", "is-assigned", "is-completed", "is-completed", "is-results", "is-results"][index]}`}
              key={label}
            >
              <span className="my-skills-metric-card-icon">
                <MetricIcon size={18} aria-hidden="true" />
              </span>
              <span className="my-skills-metric-card-copy">
                <strong>{value}</strong>
                <span>{label}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="lb-overview-top">
        <section className="lb-overview-panel">
          <div className="lb-section-head">
            <h2>Verification</h2>
            <span className="lb-overview-note">
              {total} submitted · excludes drafts
            </span>
          </div>
          <div
            className="lb-verification-chart"
            aria-label="Verification status comparison"
          >
            {counts.map((item) => {
              const percent = total
                ? Math.round((item.count / total) * 100)
                : 0;
              return (
                <button
                  key={item.status}
                  className={`lb-verification-row is-${item.status.toLowerCase()} ${highlight && highlight !== item.status ? "is-muted" : ""}`}
                  onClick={() => statusAction(item.status)}
                  onFocus={() => setHighlight(item.status)}
                  onBlur={() => setHighlight(null)}
                  onMouseEnter={() => setHighlight(item.status)}
                  onMouseLeave={() => setHighlight(null)}
                  onKeyDown={focusStatus}
                  aria-label={`${item.status}: ${item.count} entries, ${percent} percent. View records`}
                >
                  <span className="lb-verification-label">
                    <span>{item.status}</span>
                    <strong>
                      {item.count}
                      <small>{percent}%</small>
                    </strong>
                  </span>
                  <span className="lb-verification-track">
                    <span style={{ width: percent + "%" }} />
                  </span>
                </button>
              );
            })}
          </div>
          <p className="lb-overview-note" aria-live="polite">
            {!total
              ? "Submit an entry to see verification progress."
              : highlight
                ? "View " + highlight.toLowerCase() + " entries"
                : "Select a status to view entries"}
          </p>
        </section>
        <section className="lb-overview-panel">
          <div className="lb-section-head">
            <h2>
              Needs your action{" "}
              <span className="lb-overview-count">
                {tasks.length +
                  drafts.length +
                  remedials.length +
                  finalTasks.length}
              </span>
            </h2>
            <button
              className="lb-text-btn"
              onClick={() => onNavigate("search", undefined, "Needs action")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          {finalTasks.map((record) => (
            <div className="lb-action-row" key={record.subject}>
              <FilePenLine size={16} />
              <span>
                <strong>{subjectLabel(record.subject, record.subjectName)}</strong>
                <small>Subject approval · {record.status}</small>
              </span>
              <button
                className="lb-action-link"
                onClick={() => onSubject(record.subject, true)}
              >
                {record.status === "Returned"
                  ? "Review and resubmit"
                  : "Submit logbook"}
                <ArrowRight size={13} />
              </button>
            </div>
          ))}
          {actions.length ? (
            actions.map((entry) => (
              <div className="lb-action-row" key={entry.id}>
                {entry.status === "Draft" ? (
                  <FilePenLine size={16} />
                ) : (
                  <Undo2 size={16} />
                )}
                <span>
                  <span className="lb-title-with-indicators">
                    <strong title={entryTitle(entry)}>
                      {entryTitle(entry)}
                    </strong>
                    <LogbookCommentBadge entry={entry} />
                  </span>
                  <small>
                    {subjectLabel(entry.subject, entry.subjectName)}
                    {entry.assignment?.due
                      ? ` · Due ${formatDate(entry.assignment.due)}`
                      : ""}
                  </small>
                </span>
                <button
                  className="lb-action-link"
                  onClick={() =>
                    entry.source === "skills"
                      ? onOpen(entry.id)
                      : ["Draft", "To do"].includes(entry.status)
                        ? onEdit(entry)
                        : isGraded(entry)
                          ? onRemedial(entry)
                          : onEdit(entry)
                  }
                >
                  {entry.source === "skills"
                    ? "View skill activity"
                    : entry.status === "Draft"
                      ? "Continue draft"
                      : entry.status === "To do"
                        ? "Complete entry"
                        : isGraded(entry)
                          ? "Log remedial"
                          : "Edit and resubmit"}
                  <ArrowRight size={13} />
                </button>
              </div>
            ))
          ) : (
            <p className="lb-overview-empty">
              <CheckCircle2 size={18} />{" "}
              {finalTasks.length
                ? "No individual entries need your attention."
                : "No entries need your attention."}
            </p>
          )}
        </section>
      </div>
      <LogbookInsights
        entries={entries}
        identity={identity}
        onNavigate={onNavigate}
        onSubject={onSubject}
      />
      <div className="lb-overview-bottom">
        <section className="lb-overview-panel">
          <div className="lb-section-head">
            <h2>Recent activity</h2>
            <button
              className="lb-text-btn"
              onClick={() => onNavigate("search")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>

          {recent.length ? (
            recent.map((entry) => (
              <button
                className="lb-recent-row"
                key={entry.id}
                onClick={() => onOpen(entry.id)}
              >
                <span className="lb-recent-icon">
                  <BookOpen size={18} />
                </span>
                <span className="lb-recent-name">
                  <span className="lb-title-with-indicators">
                    <strong title={entryTitle(entry)}>
                      {entryTitle(entry)}
                    </strong>
                    <LogbookCommentBadge entry={entry} />
                  </span>
                  <small title={subjectLabel(entry.subject, entry.subjectName)}>
                    {subjectLabel(entry.subject, entry.subjectName)} / {facultyName(entry.faculty)}
                  </small>
                </span>
                <span className="lb-recent-meta">
                  {entry.attemptNumber && (
                    <small>Attempt {entry.attemptNumber}</small>
                  )}
                  <span
                    className={`lb-status is-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
                  >
                    {entry.status}
                  </span>
                  <time dateTime={latestEntryEvent(entry)}>
                    {formatDate(latestEntryEvent(entry))}
                  </time>
                </span>
                <ChevronRight size={16} />
              </button>
            ))
          ) : (
            <p className="lb-overview-empty">
              Your entries will appear here once you start logging.
            </p>
          )}
        </section>
        <section className="lb-overview-panel">
          <div className="lb-section-head">
            <h2>Active subjects</h2>
            <button
              className="lb-text-btn"
              onClick={() => onNavigate("subjects")}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          {subjects.length ? (
            <div className="lb-active-subject-cards">
              {subjects.map((subject) => (
                <LogbookSubjectCard
                  key={subject.name}
                  subject={subject}
                  approval={signoffs.find(
                    (record) => record.subject === subject.name,
                  )}
                  entries={entries}
                  onSubject={onSubject}
                />
              ))}
            </div>
          ) : (
            <p className="lb-overview-empty">
              Subjects appear after you submit an entry.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------- LogbookBoundary.jsx ---------- */
/** Isolates rendering failures from the surrounding application shell. */
export class LogbookBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="lb-boundary" role="alert">
        <h2>Logbook could not be displayed</h2>
        <p>Your saved records have been kept. Reload to try again.</p>
        <button onClick={() => window.location.reload()}>Reload page</button>
      </section>
    ) : (
      this.props.children
    );
  }
}

/* ---------- LogbookEvidence.jsx ---------- */
/** Accessible thumbnails and full-size inspection; stored data URLs / S3 links are restricted to images. */
function logbookPhotoSrc(photo = {}) {
  // Only use displayable image sources — never photo.key (storage/object id).
  const candidates = [photo.dataUrl, photo.url];
  for (const value of candidates) {
    const src = String(value || "").trim();
    if (/^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/.test(src)) return src;
  }
  return "";
}

export function LogbookEvidence({ photos = [], theme }) {
  const [selected, setSelected] = useState(null);
  const visible = (photos || [])
    .map((photo) => ({ ...photo, src: logbookPhotoSrc(photo) }))
    .filter((photo) => photo.src);
  if (!visible.length) return null;
  return (
    <section className="lb-stack lb-evidence" aria-label="Evidence photos">
      <h3>Evidence photos ({visible.length})</h3>
      <div className="lb-evidence-grid">
        {visible.map((photo, index) => (
          <button
            type="button"
            className="lb-evidence-photo"
            key={photo.id || photo.key || `${photo.name}-${index}`}
            onClick={() => setSelected(photo)}
            aria-label={`Enlarge ${photo.name || "photo"}`}
          >
            <img src={photo.src} alt="" loading="lazy" />
            <span>{photo.name || `Photo ${index + 1}`}</span>
          </button>
        ))}
      </div>
      {selected && (
        <LogbookDrawer
          title={selected.name || "Evidence photo"}
          subtitle="Evidence photo"
          theme={theme}
          onClose={() => setSelected(null)}
        >
          <div className="lb-drawer-body">
            <img
              className="lb-evidence-full"
              src={selected.src}
              alt={selected.name || "Evidence photo"}
            />
          </div>
          <footer className="lb-drawer-foot">
            <button
              type="button"
              className="lb-btn"
              onClick={() => setSelected(null)}
            >
              Close photo
            </button>
          </footer>
        </LogbookDrawer>
      )}
    </section>
  );
}

/* ---------- LogbookAccordionSection.jsx ---------- */
/** Controlled accordion section. Collapsed content unmounts; values remain in the parent form.
 * @param {{index:number,title:string,summary:string,open:boolean,complete:boolean,disabled?:boolean,onOpen:Function,children:import('react').ReactNode}} props
 */
export function LogbookAccordionSection({
  index,
  title,
  summary,
  open,
  complete,
  disabled,
  onOpen,
  children,
}) {
  const id = `lb-step-${index}`;
  return (
    <section className={`lb-accordion ${open ? "is-open" : ""}`}>
      <h3 className="lb-accordion-heading">
        <button
          id={`${id}-heading`}
          type="button"
          className="lb-accordion-trigger"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          disabled={disabled}
          onClick={onOpen}
        >
          <span
            className={`lb-step-number ${complete ? "is-complete" : ""}`}
            aria-label={complete ? "Complete" : `Step ${index + 1}`}
          >
            {complete ? <Check size={15} /> : index + 1}
          </span>
          <span className="lb-step-copy">
            <strong>{title}</strong>
            <small>{summary}</small>
          </span>
          <ChevronDown
            size={16}
            className="lb-step-chevron"
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-heading`}
        hidden={!open}
      >
        {open && <div className="lb-accordion-body">{children}</div>}
      </div>
    </section>
  );
}

/* ---------- LogbookPicker.jsx ---------- */
/** Searchable, grouped single-select with keyboard navigation and a committed value.
 * @param {{name:string,label:string,value:string,options:Array<{value:string,label:string,group?:string,search?:string}>,onChange:Function,placeholder?:string,disabled?:boolean,error?:string,required?:boolean}} props
 */
export function LogbookPicker({
  name,
  label,
  value,
  options,
  onChange,
  placeholder = "Search or select",
  disabled = false,
  error,
  required = false,
}) {
  const id = useId();
  const input = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const selected = options.find((option) => option.value === value);
  const matches = options.filter((option) =>
    `${option.label} ${option.group || ""} ${option.search || ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const activeIndex = Math.min(active, Math.max(0, matches.length - 1));
  const groups = [...new Set(matches.map((option) => option.group || ""))];
  useEffect(() => {
    if (open)
      list.current
        ?.querySelector('[data-active="true"]')
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open, query]);
  const show = () => {
    setQuery("");
    setActive(
      Math.max(
        0,
        options.findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  };
  const choose = (option) => {
    onChange(option.value);
    setOpen(false);
    setQuery("");
  };
  const keyDown = (event) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (
      ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) &&
      (open || event.key.startsWith("Arrow"))
    ) {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      setActive(
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? matches.length - 1
            : (activeIndex +
                (event.key === "ArrowDown" ? 1 : -1) +
                matches.length) %
              Math.max(1, matches.length),
      );
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      if (matches[activeIndex]) choose(matches[activeIndex]);
    }
  };
  return (
    <div
      className={`lb-picker ${open ? "is-open" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="lb-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      <div
        className={`lb-picker-control ${error ? "has-error" : ""} ${disabled ? "is-disabled" : ""}`}
      >
        <Search size={16} aria-hidden="true" />
        <input
          ref={input}
          id={id}
          name={name}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={
            open && matches.length ? `${id}-option-${activeIndex}` : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-required={required}
          disabled={disabled}
          value={open ? query : selected?.label || ""}
          placeholder={open && selected ? selected.label : placeholder}
          onFocus={show}
          onClick={() => {
            if (!open) show();
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={keyDown}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={`Show ${label.toLowerCase()} options`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (open) setOpen(false);
            else {
              input.current.focus();
              show();
            }
          }}
        >
          <ChevronDown size={16} />
        </button>
      </div>
      {error && (
        <small id={`${id}-error`} className="lb-error">
          {error}
        </small>
      )}
      {open && !disabled && (
        <div className="lb-picker-menu">
          <div className="lb-picker-menu-head">
            <span>{query ? "Search results" : "Select an option"}</span>
            <span aria-live="polite">{matches.length} options</span>
          </div>
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="lb-picker-list"
          >
            {groups.map((group) => (
              <div role="group" aria-label={group || label} key={group}>
                {group && (
                  <div className="lb-picker-group" aria-hidden="true">
                    {group}
                  </div>
                )}
                {matches
                  .filter((option) => (option.group || "") === group)
                  .map((option) => {
                    const index = matches.indexOf(option);
                    return (
                      <div
                        key={option.value}
                        id={`${id}-option-${index}`}
                        role="option"
                        aria-selected={option.value === value}
                        data-active={index === activeIndex}
                        className="lb-picker-option"
                        onMouseEnter={() => setActive(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose(option)}
                      >
                        <span>{option.label}</span>
                        {option.value === value && (
                          <Check size={16} aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
              </div>
            ))}
            {!matches.length && (
              <p className="lb-picker-empty">
                No matches. Try a different search.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- LogbookEntryForm.jsx ---------- */
/** Progressive accordion learner form. Selection changes confirm only when entered fields would be removed.
 * @param {{entry:Object, entries:Object[], mode:'new'|'edit'|'remedial', theme:string, onSaved:Function, onClose:Function}} props
 */
export function LogbookEntryForm({
  entry,
  entries = [],
  workflow,
  mode,
  theme,
  onSaved,
  onClose,
}) {
  const [form, setForm] = useState(() => ({
    ...entry,
    values: { ...entry.values },
    extra: { ...entry.extra, attachments: entry.extra?.attachments || [] },
    fAck: false,
  }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [dirty, setDirty] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [selectionChange, setSelectionChange] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [step, setStep] = useState(entry.subject && entry.cat ? 1 : 0);
  const formRef = useRef(null);
  const noticeRef = useRef(null);
  const savingRef = useRef(false);
  const lock = Boolean(
    form.linkedTo ||
    form.assignment ||
    ["Pending", "Returned"].includes(form.status),
  );
  const writeBlock = subjectWriteBlock(
    workflow,
    form.studentId || "MC2568",
    form.subject,
  );
  const parent = entries.find((item) => item.id === form.linkedTo);
  const subject = SUBJECTS.find((item) => item.name === form.subject);
  const category = CATEGORIES.find((item) => item.id === form.cat);
  const groups = getLogbookGroups(
    form.cat,
    form.subject,
    Boolean(form.linkedTo),
  ).map((group) => {
    // Pair short identifiers and dates; keep long activity titles on their own row.
    const date = group.fields.find((field) => field.key === "date");
    const first = group.fields[0];
    return date && first && !first.wide && first.key !== "date"
      ? {
          ...group,
          fields: [
            first,
            date,
            ...group.fields.filter(
              (field) => field !== first && field !== date,
            ),
          ],
        }
      : group;
  });
  const schemaKeys = new Set(
    groups.flatMap((group) => group.fields.map((field) => field.key)),
  );
  const previousValues = Object.entries(form.values).filter(
    ([key, value]) => !schemaKeys.has(key) && String(value || "").trim(),
  );
  const visibleCategories = availableLogCategories(
    form.subject,
    form.cat,
  ).filter(
    (item) =>
      !["skill", "cert"].includes(item.id) || (lock && item.id === form.cat),
  );
  const recent = recentLogCategories(entries).filter((item) =>
    visibleCategories.some((category) => category.id === item.id),
  );
  const subjectOptions = SUBJECTS.map((item) => ({
    value: item.name,
    label: `${item.label} · ${item.phase}`,
    group: item.phase,
    search: item.name,
  }));
  const categoryOptions = visibleCategories.map((item) => ({
    value: item.id,
    label: item.name,
    group: item.group,
  }));
  const validation = validateEntry(form, true, today(), entry);
  const contextReady = Boolean(
    subject && category && !validation.subject && !validation.cat,
  );
  const detailsErrors = Object.fromEntries(
    Object.entries(validation).filter(
      ([key]) => !["faculty", "fAck"].includes(key),
    ),
  );
  const detailsReady = contextReady && !Object.keys(detailsErrors).length;
  const openStep = (next) => {
    setStep(next);
    requestAnimationFrame(() => {
      const heading = formRef.current?.querySelector(
        "#lb-step-" + next + "-heading",
      );
      heading?.focus();
      heading?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  };
  const commitSelection = (next) => {
    setDirty(true);
    setErrors({});
    setForm(next);
    setSelectionChange(null);
    if (next.subject && next.cat) openStep(1);
  };
  const clearError = (key) =>
    setErrors((current) => ({ ...current, [key]: "" }));
  const change = (key, value) => {
    setDirty(true);
    clearError(key);
    setForm((current) => ({ ...current, fAck: false, [key]: value }));
  };
  const valueChange = (key, value) => {
    setDirty(true);
    clearError(key);
    setForm((current) => {
      const values = { ...current.values, [key]: value };
      if (key === "competency") {
        const skill = subject?.skills.find((item) => item.code === value);
        if (
          skill &&
          schemaKeys.has("activity") &&
          !current.assignment?.locked?.includes("activity")
        )
          values.activity = skill.name;
      }
      return { ...current, values, fAck: false };
    });
  };
  const extraChange = (key, value) => {
    setDirty(true);
    clearError(key);
    setForm((current) => ({
      ...current,
      extra: { ...current.extra, [key]: value },
      fAck: false,
    }));
  };
  const showNotice = () =>
    requestAnimationFrame(() => {
      noticeRef.current?.scrollIntoView({ block: "nearest" });
      noticeRef.current?.focus();
    });
  const select = (key, value) => {
    if (lock || form[key] === value) return;
    const change = changeLogSelection(form, key, value);
    if (change.removed.length) {
      setSelectionChange(change);
      showNotice();
      return;
    }
    commitSelection(change.form);
  };
  const revealErrors = (next) => {
    setErrors(next);
    const first = Object.keys(next)[0];
    setStep(
      ["subject", "cat"].includes(first)
        ? 0
        : ["faculty", "fAck"].includes(first)
          ? 2
          : 1,
    );
    if (next.remarks || next.attachments || next.notes || next.comment)
      setMoreOpen(true);
    requestAnimationFrame(() => {
      const field = formRef.current?.querySelector(
        `[name="${Object.keys(next)[0]}"]`,
      );
      field?.focus();
      field?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  };
  const save = async (submit) => {
    if (savingRef.current) return;
    if (writeBlock) {
      setFailure(writeBlock);
      showNotice();
      return;
    }
    const next = validateEntry(form, submit, today(), entry);
    if (Object.keys(next).length) {
      setConfirmClose(false);
      revealErrors(next);
      return;
    }
    savingRef.current = true;
    setBusy(true);
    setFailure("");
    try {
      await saveLogbookEntry(form, submit);
      onSaved(
        submit
          ? "Entry submitted for verification."
          : form.assignment
            ? "Progress saved."
            : "Changes saved.",
      );
    } catch (error) {
      setFailure(error.message);
      showNotice();
      setBusy(false);
    } finally {
      savingRef.current = false;
    }
  };
  const advance = () => {
    const next =
      step === 0
        ? Object.fromEntries(
            Object.entries(validation).filter(([key]) =>
              ["subject", "cat"].includes(key),
            ),
          )
        : detailsErrors;
    if (Object.keys(next).length) {
      revealErrors(next);
      return;
    }
    setErrors({});
    openStep(step === 0 ? 1 : 2);
  };
  const close = () => {
    if (!dirty) {
      onClose();
      return;
    }
    if (
      !writeBlock &&
      (["new", "remedial"].includes(mode) ||
        ["Draft", "To do"].includes(form.status))
    ) {
      if (
        form.subject &&
        form.cat &&
        !Object.keys(validateEntry(form, false, today(), entry)).length
      ) {
        void save(false);
        return;
      }
    }
    setConfirmClose(true);
    showNotice();
  };
  const attach = async (files) => {
    if (files.length + form.extra.attachments.length > 3) {
      setFailure("Attach up to three photos.");
      showNotice();
      return;
    }
    if (
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setFailure("Choose JPG, PNG or WebP photos up to 300 KB each.");
      showNotice();
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      const attachments = await Promise.all(files.map(prepareLogbookPhoto));
      extraChange("attachments", [...form.extra.attachments, ...attachments]);
    } catch (error) {
      setFailure(error.message);
      showNotice();
    } finally {
      setBusy(false);
    }
  };
  const field = (
    key,
    definition = getLogbookField(form.cat, key, form.subject),
  ) => {
    const props = {
      id: `lb-${key}`,
      name: key,
      value:
        (key === "numReq"
          ? certificationTarget(
              form.subject,
              form.values.competency || form.values.activity,
            )
          : key === "date"
            ? form.date
            : form.values[key]) || "",
      onChange: (event) =>
        key === "date"
          ? change("date", event.target.value)
          : valueChange(key, event.target.value),
      "aria-invalid": Boolean(errors[key]),
      "aria-describedby": errors[key] ? `lb-error-${key}` : undefined,
      "aria-required": Boolean(definition.required && key !== "numReq"),
      placeholder: definition.placeholder,
      readOnly:
        key === "numReq" ||
        Boolean(
          form.linkedTo &&
          [
            "competency",
            ...(!parent?.values.competency ? ["activity"] : []),
          ].includes(key),
        ),
      disabled: Boolean(writeBlock || form.assignment?.locked?.includes(key)),
    };
    const configuredCompetencies =
      key === "competency" && subject?.skills.length > 0;
    return (
      <label
        className={`lb-field ${definition.wide || (form.cat === "emergency" && key === "date") ? "lb-field-wide" : ""}`}
        key={key}
        htmlFor={`lb-${key}`}
      >
        <span>
          {definition.label}
          {definition.required && key !== "numReq" && (
            <span className="lb-required" aria-hidden="true">
              {" "}
              *
            </span>
          )}
        </span>
        {definition.type === "select" ? (
          <span className="lb-entry-select">
            <select {...props}>
              <option value="">Choose one</option>
              {props.value && !definition.options.includes(props.value) && (
                <option value={props.value}>
                  {props.value} (previous value)
                </option>
              )}
              {definition.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        ) : definition.type === "textarea" ? (
          <textarea {...props} rows={3} maxLength={4000} />
        ) : (
          <>
            <input
              {...props}
              list={
                configuredCompetencies ? "lb-competency-options" : undefined
              }
              type={definition.type || "text"}
              maxLength={500}
              {...(definition.type === "date"
                ? { max: today() }
                : definition.type === "number"
                  ? { min: 1, step: 1 }
                  : {})}
            />
            {configuredCompetencies && (
              <datalist id="lb-competency-options">
                {subject.skills.map((skill) => (
                  <option key={skill.code} value={skill.code}>
                    {skill.name}
                  </option>
                ))}
              </datalist>
            )}
          </>
        )}
        {key === "numReq" && (
          <small>
            {certificationTarget(
              form.subject,
              form.values.competency || form.values.activity,
            )
              ? "Set by the subject catalogue."
              : "Requirement not configured. Faculty can review this activity; it does not define a certification target."}
          </small>
        )}
        {definition.hint && <small>{definition.hint}</small>}
        {errors[key] && (
          <small className="lb-error" id={`lb-error-${key}`}>
            {errors[key]}
          </small>
        )}
      </label>
    );
  };
  return (
    <LogbookDrawer
      variant="form"
      title={
        mode === "remedial"
          ? "Log a remedial attempt"
          : mode === "edit"
            ? "Edit logbook entry"
            : "New logbook entry"
      }
      subtitle="Choose an activity, add details, then send for verification."
      theme={theme}
      onClose={close}
      busy={busy}
    >
      <form
        ref={formRef}
        className="lb-entry-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!selectionChange && !busy) {
            if (step === 2) void save(true);
            else advance();
          }
        }}
        noValidate
      >
        {writeBlock && (
          <p className="lb-alert" role="status">
            {writeBlock}
          </p>
        )}
        <fieldset disabled={busy} className="lb-entry-scroll">
          {(failure || confirmClose || selectionChange) && (
            <div ref={noticeRef} tabIndex={-1} className="lb-form-notices">
              {failure && (
                <div className="lb-alert lb-error" role="alert">
                  {failure}
                </div>
              )}
              {selectionChange && (
                <div className="lb-alert" role="alert">
                  <strong>Keep your entered information?</strong>
                  <p>
                    This selection would clear:{" "}
                    {selectionChange.removed.join(", ")}. All other fields will
                    be kept.
                  </p>
                  <div className="lb-actions">
                    <button
                      type="button"
                      className="lb-btn"
                      onClick={() => setSelectionChange(null)}
                    >
                      Keep current selection
                    </button>
                    <button
                      type="button"
                      className="lb-btn lb-primary"
                      onClick={() => {
                        commitSelection(selectionChange.form);
                      }}
                    >
                      Change selection
                    </button>
                  </div>
                </div>
              )}
              {confirmClose && (
                <div className="lb-alert" role="alert">
                  <strong>Keep your changes before closing?</strong>
                  <div className="lb-actions">
                    <button
                      type="button"
                      className="lb-btn"
                      onClick={() => setConfirmClose(false)}
                    >
                      Keep editing
                    </button>
                    {form.status !== "Pending" && !writeBlock && (
                      <button
                        type="button"
                        className="lb-btn"
                        onClick={() => save(false)}
                      >
                        {form.status === "Returned"
                          ? "Save corrections"
                          : form.assignment
                            ? "Save progress"
                            : "Save draft"}
                      </button>
                    )}
                    <button type="button" className="lb-btn" onClick={onClose}>
                      Discard changes
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          <fieldset
            className="lb-form-sections"
            disabled={Boolean(selectionChange)}
          >
            {parent && (
              <section className="lb-feedback">
                <strong>
                  Original faculty feedback ·{" "}
                  {parent.values.competency || parent.values.activity}
                </strong>
                <p>
                  {parent.extra?.facultyRemarks ||
                    "No written feedback was supplied."}
                </p>
              </section>
            )}
            {form.assignment && (
              <div className="lb-alert">
                {form.assignment.instructions ||
                  "Complete the assigned activity."}
                <p>
                  {form.assignment.due
                    ? `Due ${formatDate(form.assignment.due)}`
                    : "No deadline"}
                </p>
                <small>Faculty-supplied fields are locked.</small>
              </div>
            )}
            <p className="lb-form-hint">
              <span className="lb-required" aria-hidden="true">
                *
              </span>{" "}
              Required fields
            </p>
            {form.cat === "cert" && (
              <p className="lb-form-hint">
                Catalogue target:{" "}
                <output aria-label="Certification target">
                  {certificationTarget(
                    form.subject,
                    form.values.competency || form.values.activity,
                  ) || "Not configured"}
                </output>{" "}
                approved attempts. This target is set by the subject catalogue.
              </p>
            )}
            <LogbookAccordionSection
              index={0}
              title="Subject & category"
              summary={
                contextReady
                  ? subject.label +
                    " / " +
                    (category.shortName || category.name)
                  : "Choose where this learning belongs"
              }
              open={step === 0}
              complete={contextReady}
              onOpen={() => openStep(0)}
            >
              <LogbookPicker
                name="subject"
                label="Subject"
                value={form.subject}
                options={subjectOptions}
                onChange={(value) => select("subject", value)}
                placeholder="Search or select a subject"
                disabled={lock || busy}
                error={errors.subject}
                required
              />
              <LogbookPicker
                name="cat"
                label="Log category"
                value={form.cat}
                options={categoryOptions}
                onChange={(value) => select("cat", value)}
                placeholder="Search or select a log category"
                disabled={lock || busy}
                error={errors.cat}
                required
              />
              {!lock && recent.length > 0 && (
                <div className="lb-recent-categories">
                  <span>Recently used</span>
                  {recent.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={form.cat === item.id}
                      onClick={() => select("cat", item.id)}
                      title={item.name}
                    >
                      {form.cat === item.id && <Check size={13} />}
                      {item.shortName || item.name}
                    </button>
                  ))}
                </div>
              )}
              {lock && (
                <p className="lb-form-hint">
                  <LockKeyhole size={14} /> Subject and category are locked for
                  this{" "}
                  {mode === "remedial" ? "linked remedial attempt" : "entry"}.
                </p>
              )}
            </LogbookAccordionSection>
            <LogbookAccordionSection
              index={1}
              title="Activity details"
              summary={
                detailsReady
                  ? form.values.activity ||
                    form.values.topic ||
                    "Required details completed"
                  : contextReady
                    ? "Complete the fields for your selected category"
                    : "Select a subject and category first"
              }
              open={step === 1}
              complete={detailsReady}
              disabled={!contextReady}
              onOpen={() => openStep(1)}
            >
              {category && (
                <>
                  {category.subjects &&
                    !category.subjects.includes(form.subject) && (
                      <p className="lb-form-hint">
                        Usually logged under {category.subjects.join(" / ")}.
                      </p>
                    )}
                  {groups
                    .filter((group) => !group.locked)
                    .map((group) => (
                      <section
                        className="lb-schema-group"
                        key={group.title}
                        aria-label={group.title}
                      >
                        {group.title !== "Record" && (
                          <h4>
                            {group.title}
                            {group.locked ? " / Faculty only" : ""}
                          </h4>
                        )}
                        {group.note && (
                          <p className="lb-form-hint">{group.note}</p>
                        )}
                        <div className="lb-form-grid">
                          {group.fields.map((definition) =>
                            field(definition.key, definition),
                          )}
                        </div>
                      </section>
                    ))}
                  <p className="lb-form-hint">
                    Faculty will record any attempt, rating and certification
                    decision during review.
                  </p>
                  {previousValues.length > 0 && (
                    <details className="lb-more">
                      <summary>Previously recorded information</summary>
                      <dl className="lb-record">
                        {previousValues.map(([key, value]) => (
                          <div key={key}>
                            <dt>
                              {getLogbookField(form.cat, key, form.subject)
                                ?.label || key}
                            </dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  )}
                  <details
                    className="lb-more"
                    open={moreOpen}
                    onToggle={(event) => setMoreOpen(event.currentTarget.open)}
                  >
                    <summary>
                      <Plus size={15} /> Remarks, notes, comment and photos{" "}
                      <span>Optional</span>
                    </summary>
                    <div className="lb-form-grid">
                      <label className="lb-field lb-field-wide">
                        <span>Remarks</span>
                        <textarea
                          name="remarks"
                          rows={3}
                          maxLength={500}
                          value={form.extra.remarks || ""}
                          onChange={(event) =>
                            extraChange("remarks", event.target.value)
                          }
                        />
                        <small>
                          Up to 500 characters. Included in your submission.
                        </small>
                      </label>
                      <label className="lb-field lb-field-wide">
                        <span>Notes visible to faculty</span>
                        <textarea
                          name="notes"
                          rows={3}
                          value={form.extra.notes || ""}
                          onChange={(event) =>
                            extraChange("notes", event.target.value)
                          }
                          maxLength={textLimitFor(entry.extra?.notes)}
                        />
                        <small>
                          Up to 500 characters for new notes. Stay editable
                          after approval. Not part of the signed record.
                        </small>
                      </label>
                      {errors.notes && (
                        <small className="lb-error">{errors.notes}</small>
                      )}
                      <label className="lb-field lb-field-wide">
                        <span>Comment to faculty</span>
                        <textarea
                          name="comment"
                          rows={2}
                          maxLength={textLimitFor(entry.extra?.comment)}
                          value={form.extra.comment || ""}
                          onChange={(event) =>
                            extraChange("comment", event.target.value)
                          }
                        />
                        <small>
                          Saved with drafts; posted once when you submit. Up to
                          500 characters.
                        </small>
                        {errors.comment && (
                          <small className="lb-error">{errors.comment}</small>
                        )}
                      </label>
                      <div className="lb-field lb-field-wide">
                        <span>
                          <Paperclip size={15} /> Photos (
                          {form.extra.attachments.length}/3)
                        </span>
                        <LogbookPhotoPicker
                          count={form.extra.attachments.length}
                          max={3}
                          busy={busy}
                          onFiles={(files) => void attach(files)}
                        />
                      </div>
                      <LogbookEvidence
                        photos={form.extra.attachments}
                        theme={theme}
                      />
                      {form.extra.attachments.map((photo, index) => (
                        <div
                          key={`${photo.name}-${index}`}
                          className="lb-attachment lb-field-wide"
                        >
                          <span>{photo.name}</span>
                          <button
                            type="button"
                            className="lb-icon-btn"
                            aria-label={`Remove ${photo.name}`}
                            onClick={() =>
                              extraChange(
                                "attachments",
                                form.extra.attachments.filter(
                                  (_, i) => i !== index,
                                ),
                              )
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </details>
                </>
              )}
            </LogbookAccordionSection>
            <LogbookAccordionSection
              index={2}
              title="Faculty verification"
              summary={
                form.faculty
                  ? FACULTY.find((person) => person.id === form.faculty)
                      ?.name || "Choose faculty"
                  : "Choose a reviewer and confirm your entry"
              }
              open={step === 2}
              complete={!Object.keys(validation).length}
              disabled={!contextReady}
              onOpen={() => {
                if (Object.keys(detailsErrors).length)
                  revealErrors(detailsErrors);
                else openStep(2);
              }}
            >
              <section className="lb-alert">
                <strong>Review your submission</strong>
                <p>
                  {subjectLabel(form.subject)} / {category?.name}
                </p>
                <dl className="lb-record">
                  {groups
                    .filter((group) => !group.locked)
                    .flatMap((group) => group.fields)
                    .filter((field) => field.key !== "numReq")
                    .map((field) => (
                      <div key={field.key}>
                        <dt>{field.label}</dt>
                        <dd>
                          {field.key === "date"
                            ? formatDate(form.date)
                            : form.values[field.key] || "Not supplied"}
                        </dd>
                      </div>
                    ))}
                </dl>
                <p>{form.extra.attachments.length} evidence photos</p>
                {form.extra.remarks && <p>{form.extra.remarks}</p>}
              </section>
              <label className="lb-field">
                <span>
                  Verifying faculty{" "}
                  <span className="lb-required" aria-hidden="true">
                    *
                  </span>
                </span>
                <span className="lb-entry-select">
                  <select
                    disabled={Boolean(form.assignment)}
                    name="faculty"
                    value={form.faculty}
                    aria-required="true"
                    aria-invalid={Boolean(errors.faculty)}
                    aria-describedby={
                      errors.faculty ? "lb-faculty-error" : undefined
                    }
                    onChange={(event) => change("faculty", event.target.value)}
                  >
                    <option value="">Select faculty</option>
                    {eligibleReviewers(form.subject).map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} aria-hidden="true" />
                </span>
                {errors.faculty && (
                  <small id="lb-faculty-error" className="lb-error">
                    {errors.faculty}
                  </small>
                )}
              </label>
              <label className="lb-check">
                <input
                  name="fAck"
                  type="checkbox"
                  checked={form.fAck}
                  onChange={(event) => change("fAck", event.target.checked)}
                  aria-required="true"
                  aria-invalid={Boolean(errors.fAck)}
                  aria-describedby={errors.fAck ? "lb-ack-error" : undefined}
                />
                <span>
                  I, {learnerName(entry.studentId || "MC2568")}, confirm that
                  this is an accurate record of my learning activity.{" "}
                  <span className="lb-required" aria-hidden="true">
                    *
                  </span>
                </span>
              </label>
              {errors.fAck && (
                <small id="lb-ack-error" className="lb-error">
                  {errors.fAck}
                </small>
              )}
            </LogbookAccordionSection>
          </fieldset>
        </fieldset>
        <footer className="lb-drawer-foot lb-entry-footer">
          <span className="lb-entry-save-hint">Step {step + 1} of 3</span>
          <div className="lb-actions">
            {form.status !== "Pending" && (
              <button
                type="button"
                className="lb-btn"
                disabled={
                  busy || Boolean(selectionChange) || Boolean(writeBlock)
                }
                onClick={() => save(false)}
              >
                {form.status === "Returned"
                  ? "Save corrections"
                  : form.assignment
                    ? "Save progress"
                    : "Save draft"}
              </button>
            )}
            <button
              type="submit"
              className="lb-btn lb-primary"
              disabled={busy || Boolean(selectionChange) || Boolean(writeBlock)}
            >
              {busy ? (
                <LoaderCircle className="lb-spin" size={16} />
              ) : step === 2 ? (
                <Check size={16} />
              ) : (
                <ArrowRight size={16} />
              )}
              {busy
                ? "Saving…"
                : step === 2
                  ? form.status === "Returned"
                    ? "Resubmit for verification"
                    : "Submit for verification"
                  : "Continue"}
            </button>
          </div>
        </footer>
      </form>
    </LogbookDrawer>
  );
}

/* ---------- LogbookSkillRecord.jsx ---------- */
/** Read-only Skills projection shared by student and faculty Logbooks.
 * @param {{entry:Object,entries:Object[],theme:string,onClose:Function,onOpen:Function,onOpenSkill:Function}} props
 */
export function LogbookSkillRecord({
  entry,
  entries,
  theme,
  onClose,
  onOpen,
  onOpenSkill,
}) {
  const attempts = entries
    .filter(
      (row) =>
        row.sourceAssignmentId === entry.sourceAssignmentId &&
        row.studentId === entry.studentId,
    )
    .sort((a, b) => a.attemptNumber - b.attemptNumber);
  const performance = entry.performance;
  return (
    <LogbookDrawer
      title={entryTitle(entry)}
      subtitle={`${subjectLabel(entry.subject, entry.subjectName)} · ${entry.cat === "cert" ? "Certifiable skill" : "Skill competency"}`}
      theme={theme}
      onClose={onClose}
    >
      <div className="lb-drawer-body lb-skill-record">
        <p className="lb-alert">
          This is a read-only skill record. Complete the activity and faculty
          evaluation in Skills.
        </p>
        <dl className="lb-record">
          <div>
            <dt>Student</dt>
            <dd>
              {learnerName(entry.studentId)} · {learnerRegisterId(entry.studentId)}
            </dd>
          </div>
          <div>
            <dt>Attempt</dt>
            <dd className="lb-mono">{entry.attemptNumber}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span
                className={`lb-status is-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
              >
                {entry.status}
              </span>
            </dd>
          </div>
          <div>
            <dt>Certifiable</dt>
            <dd>{entry.cat === "cert" ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Assigned</dt>
            <dd>{formatDate(entry.assignment.assignedAt)}</dd>
          </div>
          {entry.submittedAt && (
            <div>
              <dt>Submitted</dt>
              <dd>{formatDate(entry.submittedAt)}</dd>
            </div>
          )}
          {entry.verifiedAt && (
            <div>
              <dt>Evaluated</dt>
              <dd>{formatDate(entry.verifiedAt)}</dd>
            </div>
          )}
          <div>
            <dt>Marks</dt>
            <dd>
              {!entry.marksEnabled
                ? "Disabled"
                : performance
                  ? `${performance.totalObtainedMarks ?? 0} / ${performance.totalMarks ?? 0}`
                  : "Awaiting evaluation"}
            </dd>
          </div>
        </dl>
        {entry.questionGroups?.length > 0 && (
          <section className="lb-skill-questions">
            <h3>Questions</h3>
            {entry.questionGroups.map((group) => (
              <div className="lb-skill-question-group" key={group.type}>
                <h4>
                  {group.type}
                  <span className="lb-skill-question-count">{group.items.length}</span>
                </h4>
                <ol className="lb-skill-performance">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <span>{item.text}</span>
                      {item.marks != null && item.marks !== "" && <strong>{item.marks} {Number(item.marks) === 1 ? "mark" : "marks"}</strong>}
                      {item.options.length > 0 && (
                        <p>{item.options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join("   ")}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        )}
        {entry.submissionItems?.length > 0 && (
          <section>
            <h3>Student submission</h3>
            <ul className="lb-skill-performance">
              {entry.submissionItems.map((item) => (
                <li key={item.id}>
                  <span>{item.label}</span>
                  <p>{item.answer}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        {entry.extra.facultyRemarks && (
          <section>
            <h3>Faculty feedback</h3>
            <p>{entry.extra.facultyRemarks}</p>
          </section>
        )}
        {performance?.itemSummaries?.length > 0 && (
          <section>
            <h3>Performance</h3>
            <ul className="lb-skill-performance">
              {performance.itemSummaries.map((item, index) => (
                <li key={item.id || index}>
                  <span>
                    {item.prompt ||
                      item.label ||
                      item.title ||
                      `Item ${index + 1}`}
                  </span>
                  <strong>
                    {entry.marksEnabled
                      ? `${item.obtainedMarks ?? 0} / ${item.totalMarks ?? 0}`
                      : item.decisionState === "right"
                        ? "Meets expectations"
                        : item.decisionState === "wrong"
                          ? "Needs improvement"
                          : "Not rated"}
                  </strong>
                  {item.feedback && <p>{item.feedback}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h3>Attempt history</h3>
          <div className="lb-skill-history">
            {attempts.map((attempt) => (
              <button
                type="button"
                className="lb-btn"
                key={attempt.id}
                aria-current={attempt.id === entry.id ? "true" : undefined}
                onClick={() => onOpen(attempt.id)}
              >
                Attempt {attempt.attemptNumber} · {attempt.status}
              </button>
            ))}
          </div>
        </section>
      </div>
      <footer className="lb-drawer-foot">
        <button
          className="lb-btn lb-primary"
          onClick={() => onOpenSkill(entry)}
        >
          View skill activity
        </button>
        <button className="lb-btn" onClick={onClose}>
          Done
        </button>
      </footer>
    </LogbookDrawer>
  );
}

/* ---------- LogbookCommentMessage.jsx ---------- */
/** Mark a received comment as read only when its message enters the visible drawer viewport. */
export function LogbookCommentMessage({ entryId, comment }) {
  const { isUnread, markRead } = useLogbookCommentRead(entryId);
  const [wasUnread] = useState(() => isUnread(comment));
  const element = useRef(null);
  useEffect(() => {
    const node = element.current;
    if (!node) return undefined;
    let visible = false;
    const readVisible = () => {
      if (visible && document.visibilityState === "visible") markRead(comment);
    };
    const observer = new IntersectionObserver(
      (records) => {
        visible = records[0].isIntersecting;
        readVisible();
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", readVisible);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", readVisible);
    };
  }, [comment, markRead]);
  return (
    <article
      ref={element}
      className={"lb-comment" + (wasUnread ? " is-new-comment" : "")}
    >
      <div className="lb-comment-avatar" aria-hidden="true">
        {comment.by === "faculty" ? "F" : "L"}
      </div>
      <div>
        <strong>
          {comment.who || (comment.by === "faculty" ? "Faculty" : "Learner")}
        </strong>
        {wasUnread && <span className="lb-new-comment-label">New</span>}
        <small>
          {comment.by === "faculty" ? "Faculty" : "Learner"} /{" "}
          {new Date(comment.date).toLocaleString("en-IN")}
        </small>
        <p>{comment.text}</p>
      </div>
    </article>
  );
}

/* ---------- FacultyReview.jsx ---------- */
/** Shared faculty decision controls; the service rechecks assignment on every mutation. */
export function FacultyReview({
  entry,
  actor,
  onChanged,
  onDirty,
  onBusy,
  disabled = false,
}) {
  const [attempt, setAttempt] = useState("");
  const [rating, setRating] = useState("");
  const [decision, setDecision] = useState("R");
  const [remarks, setRemarks] = useState("");
  const [faculty, setFaculty] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(false),
    formRef = useRef(null),
    validationId = useId();
  const [fieldErrors, setFieldErrors] = useState({});
  const decide = (status) => {
    const next = {
      ...(isGraded(entry) && !attempt ? { attempt: "Choose an attempt." } : {}),
      ...(isGraded(entry) && !rating ? { rating: "Choose a rating." } : {}),
      ...(status === "Returned" && !remarks.trim()
        ? { remarks: "Add feedback before returning an entry." }
        : {}),
    };
    setFieldErrors(next);
    if (Object.keys(next).length) {
      formRef.current
        ?.querySelector(`[name="${Object.keys(next)[0]}"]`)
        ?.focus();
      return;
    }
    void run(() =>
      reviewEntries([entry.id], actor, {
        status,
        attempt,
        rating,
        decision,
        remarks,
      }),
    );
  };
  useEffect(() => {
    onDirty(Boolean(attempt || rating || remarks || faculty));
  }, [attempt, rating, remarks, faculty, onDirty]);
  const run = async (operation, kind) => {
    if (saving.current || disabled) return;
    saving.current = true;
    setBusy(true);
    onBusy(true);
    setError("");
    try {
      await operation();
      if (kind === "reassign") setFaculty("");
      else {
        setAttempt("");
        setRating("");
        setRemarks("");
      }
      onChanged("Review updated.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      saving.current = false;
      setBusy(false);
      onBusy(false);
    }
  };
  if (!actionable(entry, actor))
    return (
      <p className="lb-alert">
        {entry.status === "Pending"
          ? `Read only: assigned to ${actorName(entry.faculty)}.`
          : "This entry is not awaiting review."}
      </p>
    );
  return (
    <section
      ref={formRef}
      className="lb-stack faculty-review"
      aria-busy={busy || disabled}
    >
      <h3>Faculty verification</h3>
      <fieldset
        className="faculty-fieldset lb-stack"
        disabled={disabled || busy}
      >
        {error && (
          <p role="alert" className="lb-error">
            {error}
          </p>
        )}
        {isGraded(entry) && (
          <div className="faculty-review-grid">
            <label className="lb-field">
              Attempt
              <select
                disabled={busy}
                name="attempt"
                aria-invalid={Boolean(fieldErrors.attempt)}
                aria-describedby={
                  fieldErrors.attempt ? validationId + "-attempt" : undefined
                }
                value={attempt}
                onChange={(event) => {
                  setAttempt(event.target.value);
                  setFieldErrors((current) => ({ ...current, attempt: "" }));
                }}
              >
                <option value="">Choose attempt</option>
                {!entry.linkedTo && <option value="F">First</option>}
                <option value="R">Repeat</option>
                <option value="Re">Remedial</option>
              </select>
              {fieldErrors.attempt && (
                <small
                  id={validationId + "-attempt"}
                  className="lb-error"
                  role="alert"
                >
                  {fieldErrors.attempt}
                </small>
              )}
            </label>
            <label className="lb-field">
              Rating
              <select
                disabled={busy}
                name="rating"
                aria-invalid={Boolean(fieldErrors.rating)}
                aria-describedby={
                  fieldErrors.rating ? validationId + "-rating" : undefined
                }
                value={rating}
                onChange={(event) => {
                  setRating(event.target.value);
                  setFieldErrors((current) => ({ ...current, rating: "" }));
                }}
              >
                <option value="">Choose rating</option>
                <option value="M">Meets expectations</option>
                <option value="B">Below expectations</option>
                <option value="E">Exceeds expectations</option>
              </select>
              {fieldErrors.rating && (
                <small
                  id={validationId + "-rating"}
                  className="lb-error"
                  role="alert"
                >
                  {fieldErrors.rating}
                </small>
              )}
            </label>
            <label className="lb-field">
              Return decision
              <select
                disabled={busy}
                value={decision}
                onChange={(event) => setDecision(event.target.value)}
              >
                <option value="R">Repeat</option>
                <option value="Re">Remedial</option>
              </select>
            </label>
          </div>
        )}
        <label className="lb-field">
          Feedback to learner
          <textarea
            rows={3}
            maxLength={500}
            disabled={busy}
            name="remarks"
            aria-invalid={Boolean(fieldErrors.remarks)}
            aria-describedby={
              fieldErrors.remarks ? validationId + "-remarks" : undefined
            }
            value={remarks}
            onChange={(event) => {
              setRemarks(event.target.value);
              setFieldErrors((current) => ({ ...current, remarks: "" }));
            }}
          />
          <small>Required when returning an entry.</small>
          {fieldErrors.remarks && (
            <small
              id={validationId + "-remarks"}
              className="lb-error"
              role="alert"
            >
              {fieldErrors.remarks}
            </small>
          )}
        </label>
        <div className="lb-actions">
          <button
            className="lb-btn"
            disabled={busy}
            onClick={() => decide("Returned")}
          >
            Return entry
          </button>
          <button
            className="lb-btn lb-primary"
            disabled={busy}
            onClick={() => decide("Approved")}
          >
            {busy ? "Saving…" : "Approve entry"}
          </button>
        </div>
        <label className="lb-field">
          Reassign to
          <select
            disabled={busy}
            value={faculty}
            onChange={(event) => setFaculty(event.target.value)}
          >
            <option value="">Choose department faculty</option>
            {REVIEWERS.filter(
              (person) =>
                person.id !== actor.id &&
                person.departments.includes(entry.subject),
            ).map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="lb-btn"
          disabled={busy || !faculty}
          onClick={() =>
            run(() => reassignEntry(entry.id, actor, faculty), "reassign")
          }
        >
          Reassign entry
        </button>
      </fieldset>
    </section>
  );
}

/* ---------- LogbookEntryDetail.jsx ---------- */
/** Entry inspection shared by learner and faculty demo views. Service validates lifecycle mutations.
 * @param {{entry:Object, entries:Object[], theme:string, role?:string, commentDraft:string, onCommentDraft:Function, onClose:Function, onEdit:Function, onRemedial:Function, onOpen:Function, onChanged:Function}} props
 */
export function LogbookEntryDetail({
  onOpenSkill,
  entry,
  entries,
  theme,
  workflow,
  role = "learner",
  actor = null,
  commentDraft,
  onCommentDraft,
  onClose,
  onEdit,
  onRemedial,
  onOpen,
  onChanged,
}) {
  const reader = useContext(LogbookReaderContext);
  const [notes, setNotes] = useState(entry.extra?.notes || "");
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const [leaveAction, setLeaveAction] = useState(null);
  const [commentLimit, setCommentLimit] = useState(25);
  const mutation = useRef(false);
  const writeBlock = subjectWriteBlock(
    workflow,
    entry.studentId || "MC2568",
    entry.subject,
  );
  const canDelete =
    !writeBlock &&
    ["Draft", "Pending", "Returned"].includes(entry.status) &&
    !entry.assignment &&
    !entry.linkedTo &&
    !entries.some((item) => item.linkedTo === entry.id);
  const child = entries.find((item) => matchesRemedial(entry, item));
  const [reviewDirty, setReviewDirty] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const flushNotes = async () => {
    if (role === "learner" && notes !== (entry.extra?.notes || ""))
      await updateLogbookEntry(entry.id, "notes", {
        text: notes,
        studentId: reader.id,
      });
  };
  const leave = async (action = onClose) => {
    if (reviewBusy || busy) return;
    if (reviewDirty) {
      setLeaveAction(() => action);
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      await flushNotes();
      action();
    } catch (error) {
      setFailure(error.message);
      setBusy(false);
    }
  };
  const mutate = async (action, payload, close = false) => {
    if (mutation.current || reviewBusy) return;
    mutation.current = true;
    setBusy(true);
    setFailure("");
    try {
      await flushNotes();
      await updateLogbookEntry(entry.id, action, {
        ...payload,
        studentId: reader.id,
      });
      if (action === "comment") {
        onCommentDraft("");
        setNotice("Comment posted.");
      }
      onChanged(
        action === "comment"
          ? "Comment posted."
          : action === "withdraw"
            ? "Entry removed."
            : "Faculty decision saved.",
      );
      if (close) onClose();
    } catch (error) {
      setFailure(error.message);
    } finally {
      mutation.current = false;
      setBusy(false);
    }
  };
  if (entry.source === "skills")
    return (
      <LogbookSkillRecord
        entry={entry}
        entries={entries}
        theme={theme}
        onClose={onClose}
        onOpen={onOpen}
        onOpenSkill={onOpenSkill}
      />
    );
  return (
    <LogbookDrawer
      title={entryTitle(entry)}
      subtitle={`${subjectLabel(entry.subject, entry.subjectName)} · ${CATEGORIES.find((category) => category.id === entry.cat)?.name}`}
      theme={theme}
      onClose={() => leave()}
      busy={busy || reviewBusy}
    >
      <div className="lb-drawer-body">
        {notice && (
          <div className="lb-alert" role="status">
            {notice}
          </div>
        )}
        {leaveAction && (
          <LogbookConfirm
            title="Discard unsaved review or reassignment changes?"
            onCancel={() => setLeaveAction(null)}
            onConfirm={() => {
              setReviewDirty(false);
              setLeaveAction(null);
              leaveAction();
            }}
            confirmLabel="Discard and continue"
          />
        )}
        {confirmWithdraw && (
          <LogbookConfirm
            title={
              entry.status === "Draft"
                ? "Delete this draft?"
                : `Delete this ${entry.status.toLowerCase()} entry?`
            }
            busy={busy}
            onCancel={() => setConfirmWithdraw(false)}
            onConfirm={() => mutate("withdraw", {}, true)}
            confirmLabel="Delete entry"
          >
            <p>
              This removes the entry from your logbook and the review queue.
              This action cannot be undone.
            </p>
          </LogbookConfirm>
        )}
        {failure && (
          <div className="lb-alert lb-error" role="alert">
            {failure}
          </div>
        )}
        <p className="lb-muted">
          {role === "faculty"
            ? `Reviewer: ${facultyName(entry.faculty)}${entry.faculty !== actor?.id ? " · Read-only review; comments are available." : ""}`
            : `Verifying faculty: ${facultyName(entry.faculty)}`}
        </p>
        <div className="lb-actions">
          <span
            className={`lb-status is-${entry.status.toLowerCase().replaceAll(" ", "-")}`}
          >
            {entry.status}
          </span>
          <span className="lb-muted">{formatDate(entry.date)}</span>
        </div>
        {entry.assignment && (
          <div className="lb-alert">
            {entry.assignment.instructions} |{" "}
            {entry.assignment.due
              ? `Due ${formatDate(entry.assignment.due)}`
              : "No deadline"}
          </div>
        )}
        <dl className="lb-record">
          {role === "faculty" && (
            <div>
              <dt>Student</dt>
              <dd>
                {learnerName(entry.studentId)} |{" "}
                {learnerRegisterId(entry.studentId)}
              </dd>
            </div>
          )}
          <div>
            <dt>Verifying faculty</dt>
            <dd>{facultyName(entry.faculty)}</dd>
          </div>
          {Object.entries(entry.values)
            .filter(([, value]) => value)
            .map(([key, value]) => (
              <div key={key}>
                <dt>
                  {getLogbookField(entry.cat, key, entry.subject)?.label ||
                    (key === "recordGroup"
                      ? "Record group"
                      : key === "serial"
                        ? "Serial number"
                        : key)}
                </dt>
                <dd>
                  {key === "numReq"
                    ? certificationTarget(
                        entry.subject,
                        entry.values.competency || entry.values.activity,
                      ) || "Not configured"
                    : value}
                </dd>
              </div>
            ))}
          {entry.extra?.remarks && (
            <div>
              <dt>Learner remarks</dt>
              <dd>{entry.extra.remarks}</dd>
            </div>
          )}
          {entry.submittedAt && (
            <div>
              <dt>Learner confirmation</dt>
              <dd>
                {learnerName(entry.studentId)} · confirmed{" "}
                {formatDate(entry.submittedAt)}
              </dd>
            </div>
          )}
          {entry.verifiedAt && (
            <div>
              <dt>{attestationLabel(entry.cat)}</dt>
              <dd>
                {actorName(
                  entry.audit
                    ?.filter((event) =>
                      ["Approved", "Returned"].includes(event.action),
                    )
                    .at(-1)?.actor || entry.faculty,
                )}{" "}
                · {formatDate(entry.verifiedAt)}
              </dd>
            </div>
          )}
        </dl>
        {role === "faculty" && !writeBlock && (
          <FacultyReview
            entry={entry}
            actor={actor}
            disabled={busy}
            onChanged={(message) => {
              setNotice(message);
              onChanged(message);
            }}
            onDirty={setReviewDirty}
            onBusy={setReviewBusy}
          />
        )}
        {(entry.status === "Approved" || writeBlock) && (
          <div className="lb-alert">
            {writeBlock || "This signed record is locked."} Notes and comments
            remain available.
          </div>
        )}
        {entry.extra?.facultyRemarks && (
          <div className="lb-feedback">
            <span className="lb-eyebrow">Faculty feedback</span>
            <p>{entry.extra.facultyRemarks}</p>
          </div>
        )}
        {entry.linkedTo && (
          <button
            className="lb-btn"
            disabled={busy}
            onClick={() => leave(() => onOpen(entry.linkedTo))}
          >
            View original returned entry
          </button>
        )}
        {entry.status === "Returned" &&
          !writeBlock &&
          role === "learner" &&
          isGraded(entry) && (
            <button
              className="lb-btn lb-primary"
              disabled={busy}
              onClick={() => leave(() => onRemedial(entry))}
            >
              {child?.status === "Draft"
                ? "Continue remedial draft"
                : child
                  ? "View linked remedial attempt"
                  : "Log a remedial attempt"}
            </button>
          )}
        <LogbookEvidence photos={entry.extra?.attachments} theme={theme} />
        {role === "learner" && (
          <label className="lb-field">
            <span>Notes visible to faculty</span>
            <textarea
              rows={4}
              maxLength={textLimitFor(entry.extra?.notes)}
              value={notes}
              disabled={busy}
              onChange={(event) => setNotes(event.target.value)}
            />
            <small>
              Saved when you close this drawer. Not part of the signed record.
              {entry.extra?.notesEdited
                ? ` Last edited ${formatDate(entry.extra.notesEdited)}.`
                : ""}
            </small>
          </label>
        )}
        {role === "faculty" && (
          <section className="lb-stack">
            <h3>Learner’s notes</h3>
            <p>{entry.extra?.notes || "No notes from the learner."}</p>
            {entry.extra?.notesEdited && (
              <small className="lb-muted">
                Edited {formatDate(entry.extra.notesEdited)}
              </small>
            )}
            <p className="lb-muted">
              Read-only context; not part of the signed record.
            </p>
          </section>
        )}
        <section className="lb-stack">
          <h3>
            Comments{" "}
            <LogbookCommentBadge entry={entry} showAttachments={false} />
          </h3>
          {!entry.extra?.comments?.length && (
            <p className="lb-muted">
              No comments yet. Start a conversation about this entry.
            </p>
          )}
          {(entry.extra?.comments || [])
            .slice(-commentLimit)
            .map((comment, index) => (
              <LogbookCommentMessage
                key={comment.id || index}
                entryId={entry.id}
                comment={comment}
              />
            ))}
          <LogbookPagination
            count={entry.extra?.comments?.length || 0}
            limit={commentLimit}
            onMore={() => setCommentLimit((value) => value + 25)}
          />
          <label className="lb-field">
            <span>Add a comment</span>
            <textarea
              value={commentDraft}
              onChange={(event) => onCommentDraft(event.target.value)}
              disabled={busy || reviewBusy}
              rows={3}
              maxLength={500}
            />
            <small>Posted comments cannot be edited or removed.</small>
          </label>
          <button
            className="lb-btn"
            disabled={busy || reviewBusy || !commentDraft.trim()}
            onClick={() =>
              mutate("comment", {
                authorId: reader.id,
                text: commentDraft,
                by: role,
                who:
                  role === "faculty"
                    ? actorName(actor?.id)
                    : learnerName(entry.studentId),
              })
            }
          >
            <Send size={15} /> Post comment
          </button>
        </section>
        {entry.grading && (
          <p className="lb-alert">
            Attempt:{" "}
            {{ F: "First", R: "Repeat", Re: "Remedial" }[entry.grading.attempt]}{" "}
            | Rating:{" "}
            {
              {
                M: "Meets expectations",
                B: "Below expectations",
                E: "Exceeds expectations",
              }[entry.grading.rating]
            }{" "}
            | Decision:{" "}
            {
              { C: "Certified", R: "Repeat", Re: "Remedial" }[
                entry.grading.decision
              ]
            }
          </p>
        )}
        <details>
          <summary>Entry history ({entry.audit?.length || 0})</summary>
          <ol>
            {(entry.audit || []).map((item, index) => (
              <li key={index}>
                <strong>{item.action}</strong>
                <p>
                  {actorName(item.actor)} · {formatDate(item.at)}
                </p>
                {item.remarks && <p>{item.remarks}</p>}
              </li>
            ))}
          </ol>
        </details>
      </div>
      <footer className="lb-drawer-foot">
        {role === "faculty" && !writeBlock && actionable(entry, actor) && (
          <button
            className="lb-btn lb-primary"
            disabled={busy || reviewBusy}
            onClick={() => {
              const section = document.querySelector(".faculty-review");
              section?.scrollIntoView({ block: "start" });
              section
                ?.querySelector("select, textarea, button")
                ?.focus({ preventScroll: true });
            }}
          >
            Review entry
          </button>
        )}
        {role === "learner" &&
          entry.status === "Returned" &&
          isGraded(entry) &&
          canDelete && (
            <button
              className="lb-btn"
              disabled={busy}
              onClick={() => setConfirmWithdraw(true)}
            >
              Delete returned entry
            </button>
          )}
        {role === "learner" &&
          !writeBlock &&
          (["Draft", "Pending", "To do"].includes(entry.status) ||
            (entry.status === "Returned" && !isGraded(entry))) && (
            <>
              <button
                className="lb-btn"
                disabled={busy || !canDelete}
                onClick={() => setConfirmWithdraw(true)}
              >
                {entry.status === "Draft"
                  ? "Delete draft"
                  : `Delete ${entry.status.toLowerCase()} entry`}
              </button>
              <button
                className="lb-btn lb-primary"
                disabled={busy}
                onClick={() =>
                  leave(() =>
                    onEdit({ ...entry, extra: { ...entry.extra, notes } }),
                  )
                }
              >
                {entry.status === "Returned"
                  ? "Edit and resubmit"
                  : entry.status === "To do"
                    ? "Complete entry"
                    : "Edit entry"}
              </button>
            </>
          )}
        <button className="lb-btn" disabled={busy} onClick={() => leave()}>
          {busy && <LoaderCircle size={16} className="lb-spin" />}Done
        </button>
      </footer>
    </LogbookDrawer>
  );
}

/* ---------- LogbookPage.jsx ---------- */
// Loaded globally in Sathish's App via practice-activity-theme.css; the Logbook depends on these tokens.

const NAVIGATION = [
  { name: "home", label: "Dashboard", icon: LayoutDashboard },
  { name: "subjects", label: "Subjects", icon: BookOpen },
  { name: "search", label: "All entries", icon: Search },
];

/** Page orchestration; App owns route/history. Form and detail drafts live beside their UI.
 * @param {{route:{name:string,id?:string,status?:string}, onNavigate:Function, onBack:Function, onForward:Function, canBack:boolean, canForward:boolean, theme:string, identity:Object}} props
 */
function LogbookContent({
  onOpenSkill,
  route: requestedRoute,
  onNavigate,
  onBack,
  onForward,
  canBack,
  canForward,
  theme,
  identity,
  sample = false,
  onUnavailable,
}) {
  const studentId = identity.id || identity.registerId;
  const legacyStatus = {
    pending: "Pending",
    draft: "Draft",
    approved: "Approved",
    faculty: "Pending",
  }[requestedRoute.name];
  const route = legacyStatus
    ? { ...requestedRoute, name: "search", status: legacyStatus }
    : ["home", "search", "subjects", "subject", "profile"].includes(
          requestedRoute.name,
        )
      ? requestedRoute
      : { name: "home" };
  const [entries, setEntries] = useState([]);
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(null);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [resetting, setResetting] = useState(false);
  useEffect(() => {
    let active = true;
    let loaded = false;
    const refresh = async () => {
      try {
        const [rows, state] = await Promise.all([
          listLogbookEntries(),
          getLogbookWorkflow(),
        ]);
        if (active) {
          loaded = true;
          setEntries(rows.filter((entry) => belongsTo(entry, studentId)));
          setWorkflow(state);
          setFailure("");
        }
      } catch (error) {
        if (!active) return;
        // Only a failed first load falls back; never swap real records for sample ones.
        if (!loaded && !sample && isLogbookOutage(error)) onUnavailable?.();
        else setFailure(error.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    const storage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) void refresh();
    };
    void refresh();
    window.addEventListener("medsy-logbook-changed", refresh);
    window.addEventListener("storage", storage);
    return () => {
      active = false;
      window.removeEventListener("medsy-logbook-changed", refresh);
      window.removeEventListener("storage", storage);
    };
  }, [studentId]);
  const selected = entries.find((entry) => entry.id === selectedId);
  const subject = SUBJECTS.find((item) => item.name === route.id);
  const title =
    route.name === "profile"
      ? "My profile"
      : route.name === "subject"
        ? subject?.label || "Subjects"
        : route.name === "faculty"
          ? "Faculty verification"
          : NAVIGATION.find((item) => item.name === route.name)?.label ||
            "Dashboard";
  const navigate = (name, id, status) =>
    onNavigate({ name, id, ...(status !== undefined ? { status } : {}) });
  const newEntry = (subjectName = "", cat = "", skill) => {
    if (sample) {
      setNotice(SAMPLE_READ_ONLY);
      return;
    }
    const reason = subjectWriteBlock(workflow, studentId, subjectName);
    if (reason) {
      setNotice(reason);
      return;
    }
    setSelectedId(null);
    setForm({
      mode: "new",
      entry: {
        id: newId(),
        studentId,
        subject: subjectName,
        cat,
        date: today(),
        status: "Draft",
        faculty: "",
        values: skill ? { competency: skill.code, activity: skill.name } : {},
        extra: {},
      },
    });
  };
  const edit = (entry) => {
    if (entry.source === "skills") {
      setSelectedId(entry.id);
      return;
    }
    const reason = subjectWriteBlock(workflow, studentId, entry.subject);
    if (reason) {
      setNotice(reason);
      return;
    }
    setSelectedId(null);
    setForm({ mode: "edit", entry });
  };
  const remedial = (entry) => {
    const reason = subjectWriteBlock(workflow, studentId, entry.subject);
    if (reason) {
      setNotice(reason);
      return;
    }
    const child = entries.find((item) => matchesRemedial(entry, item));
    if (child) {
      if (child.status === "Draft") edit(child);
      else setSelectedId(child.id);
      return;
    }
    setSelectedId(null);
    setForm({
      mode: "remedial",
      entry: {
        id: newId(),
        studentId,
        subject: entry.subject,
        cat: entry.cat,
        date: today(),
        status: "Draft",
        faculty: entry.faculty,
        linkedTo: entry.id,
        values: {
          competency: entry.values.competency || "",
          activity: entry.values.activity || "",
        },
        extra: {},
      },
    });
  };
  const reset = async () => {
    setResetting(true);
    try {
      await resetLogbook(studentId);
      setCommentDrafts({});
      setSelectedId(null);
      setNotice("Sample Logbook restored.");
    } catch (error) {
      setFailure(error.message);
    } finally {
      setResetting(false);
    }
  };
  return (
    <section
      className={`vx-content ospe-page my-skills-page logbook-scope lb-page ${route.name !== "home" ? "lb-working-view" : ""}`}
      aria-label="Logbook"
    >
      <div className="ospe-shell my-skills-shell lb-shell">
        <PageNavigationHeader
          items={
            route.name === "home"
              ? ["My Pages", "My logbook"]
              : [
                  "My Pages",
                  { label: "My logbook", onClick: () => navigate("home") },
                  ...(route.name === "subject"
                    ? [
                        {
                          label: "Subjects",
                          onClick: () => navigate("subjects"),
                        },
                      ]
                    : []),
                  title,
                ]
          }
          onBack={onBack}
          onForward={onForward}
          canBack={canBack}
          canForward={canForward}
        />
        <header className="my-skills-overview lb-page-head">
          <div className="my-skills-overview-main">
            <span className="ospe-kicker">My Skills</span>
            <div className="my-skills-overview-copy">
              <h1>Logbook</h1>
              <p>
                Record your learning experiences, track competency progress, and
                follow up on faculty verification.
              </p>
            </div>
            <nav className="lb-navigation" aria-label="Logbook views">
              {NAVIGATION.map(({ name, label, icon }) => {
                const NavIcon = icon;
                return (
                  <button
                    key={name}
                    className={`my-skills-filter-chip ${route.name === name || (name === "subjects" && route.name === "subject") ? "is-active" : ""}`}
                    aria-current={
                      route.name === name ||
                      (name === "subjects" && route.name === "subject")
                        ? "page"
                        : undefined
                    }
                    onClick={() => navigate(name)}
                  >
                    <NavIcon size={15} />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="my-skills-live-card lb-create-card">
            <div className="my-skills-live-card-top">
              <span className="my-skills-live-indicator">
                <BookOpen size={15} /> Your learning record
              </span>
              <button
                type="button"
                className="lb-card-profile"
                aria-label="My profile"
                title="My profile"
                aria-current={route.name === "profile" ? "page" : undefined}
                onClick={() => navigate("profile")}
              >
                <UserRound size={18} />
              </button>
            </div>
            <div className="my-skills-live-card-body">
              <strong>Capture your next experience</strong>
              <p>
                Add an activity, reflect on what you learned, and submit it for
                verification.
              </p>
            </div>
            {/* Wrapper carries the tooltip so it is not dimmed with the disabled button. */}
            <span className="lb-upcoming-tip" data-tooltip="Upcoming">
            <button
              className="tool-btn my-skills-live-card-cta lb-new-entry-btn"
              // Entry creation is switched off for now; restore the previous
              // loading / sample / failure / subjectWriteBlock check to re-enable.
              disabled
              onClick={() =>
                newEntry(route.name === "subject" ? subject?.name : "")
              }
            >
              <Plus size={16} />
              Create New Logbook Entry
            </button>
            </span>
          </div>
        </header>
        {notice && (
          <div className="lb-alert" role="status">
            {notice}
            <button className="lb-btn" onClick={() => setNotice("")}>
              Dismiss
            </button>
          </div>
        )}
        {failure && (
          <div className="lb-alert lb-error" role="alert">
            {failure}
            <LogbookStorageRecovery message={failure} />
            <button className="lb-btn" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        )}
        {loading ? (
          <LogbookBodySkeleton />
        ) : (
          !failure && (
            <div className="lb-content">
              {route.name === "home" && (
                <LogbookDashboard
                  identity={identity}
                  signoffs={Object.values(workflow?.signoffs || {}).filter(
                    (record) => record.studentId === studentId,
                  )}
                  onEdit={edit}
                  onRemedial={remedial}
                  entries={entries}
                  onNavigate={navigate}
                  onOpen={setSelectedId}
                  onSubject={(id, approval) =>
                    onNavigate({
                      name: "subject",
                      id,
                      approval: approval ? "open" : "",
                    })
                  }
                />
              )}
              {route.name === "subjects" && (
                <LogbookSubjects
                  workflow={workflow}
                  studentId={studentId}
                  entries={entries}
                  onSubject={(id) => navigate("subject", id)}
                />
              )}
              {route.name === "subject" && subject && (
                <LogbookSubjectDetail
                  workflow={workflow}
                  onRemedial={remedial}
                  view={route}
                  onFilter={(patch) => onNavigate({ ...route, ...patch }, true)}
                  theme={theme}
                  key={subject.name}
                  subject={subject}
                  entries={entries}
                  onOpen={setSelectedId}
                  onNew={newEntry}
                  studentId={studentId}
                  onChanged={setNotice}
                />
              )}
              {route.name === "search" && (
                <SearchView
                  view={route}
                  onFilter={(patch) => onNavigate({ ...route, ...patch }, true)}
                  signoffs={Object.values(workflow?.signoffs || {}).filter(
                    (record) => record.studentId === studentId,
                  )}
                  onSubject={(id) =>
                    onNavigate({ name: "subject", id, approval: "open" })
                  }
                  entries={entries}
                  onOpen={setSelectedId}
                  initialStatus={route.status}
                />
              )}
              {route.name === "subject" && !subject && (
                <div className="lb-card lb-empty">
                  <p>This subject is unavailable.</p>
                  <button
                    className="lb-btn"
                    onClick={() => navigate("subjects")}
                  >
                    Browse subjects
                  </button>
                </div>
              )}
              {route.name === "profile" && (
                <ProfileView
                  entries={entries}
                  identity={identity}
                  onReset={reset}
                  busy={resetting}
                />
              )}
            </div>
          )
        )}
      </div>
      {form && (
        <LogbookEntryForm
          key={form.entry.id}
          {...form}
          workflow={workflow}
          entries={entries}
          theme={theme}
          onClose={() => {
            void closeLogbookDrawer(() => setForm(null));
          }}
          onSaved={(message) => {
            void closeLogbookDrawer(() => {
              setForm(null);
              setNotice(message);
            });
          }}
        />
      )}
      {selected && !form && (
        <LogbookEntryDetail
          onOpenSkill={onOpenSkill}
          key={selected.id}
          entry={selected}
          workflow={workflow}
          entries={entries}
          theme={theme}
          role="learner"
          commentDraft={commentDrafts[selected.id] || ""}
          onCommentDraft={(text) =>
            setCommentDrafts((current) => ({ ...current, [selected.id]: text }))
          }
          onClose={() => {
            void closeLogbookDrawer(() => setSelectedId(null));
          }}
          onEdit={edit}
          onRemedial={remedial}
          onOpen={setSelectedId}
          onChanged={setNotice}
        />
      )}
    </section>
  );
}
export function LogbookPage(props) {
  return (
    <LogbookBoundary>
      <LogbookReaderContext.Provider
        value={{
          id: props.identity.id || props.identity.registerId,
          name: props.identity.name,
          role: "learner",
        }}
      >
        <LogbookContent {...props} />
      </LogbookReaderContext.Provider>
    </LogbookBoundary>
  );
}
