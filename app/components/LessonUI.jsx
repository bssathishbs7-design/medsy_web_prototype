"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Tooltip from "@mui/material/Tooltip";
import FullscreenRoundedIcon from "@mui/icons-material/FullscreenRounded";
import FormatListBulletedRoundedIcon from "@mui/icons-material/FormatListBulletedRounded";
import ViewAgendaOutlinedIcon from "@mui/icons-material/ViewAgendaOutlined";

// LessonFigure.jsx
/** Image preview reusing the caller's existing viewer and access checks.
 * @param {{image: {img_src: string, url?: string, title?: string, caption?: string}, index: number, onExpand: Function}} props
 * Captions come from API metadata; an unlabelled image receives a neutral figure number.
 */
export function LessonFigure({ image, index, onExpand }) {
  const caption = [image.caption, image.title].find((text) => typeof text === "string" && text.trim()) || `Figure ${index + 1}`;
  return (
    <figure className="lesson-figure">
      <div className="lesson-figure-preview">
        <img src={image.img_src} alt={caption} loading="lazy" />
        <button className="lesson-figure-expand" type="button" onClick={() => onExpand(image.img_src, image.url)} aria-label={`Expand ${caption}`} title="Expand image">
          <FullscreenRoundedIcon aria-hidden="true" />
        </button>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// LessonHeading.jsx
/** Read heading text from a ReactMarkdown HAST node, including bold/link children.
 * @param {{value?: string, children?: Array<object>}} node
 * @returns {string}
 */
function headingText(node) {
  return node?.value ?? (node?.children || []).map(headingText).join("");
}

/**
 * Preserve the API's heading tag and content while distinguishing numbered depth.
 * Some lessons use h5 for both `1.1` and `1.1.1`; Markdown level alone is insufficient.
 * @param {{node: object, children: React.ReactNode, tag: string}} props
 */
function LessonHeading({ node, children, tag, ...props }) {
  const text = headingText(node).trim();
  const objective = headingText(node).match(/^\s*(?:\d+[.)]\s*)?LO\s*(\d+)\s*[:.\-–—]\s*/i);
  const number = text.match(/^(\d+(?:\.\d+)*)(?:\.)?\s+/);
  const depth = objective
    ? 1
    : number?.[1].split(".").length;
  const role = depth ? ["section", "subsection", "detail"][Math.min(depth, 3) - 1]
    : { h4: "subsection", h5: "detail", h6: "detail" }[tag];
  if (objective) {
    let remaining = objective[0].length;
    const stripPrefix = (items) => React.Children.map(items, (child) => {
      if (typeof child === "string") {
        const skip = Math.min(remaining, child.length);
        remaining -= skip;
        return child.slice(skip);
      }
      return React.isValidElement(child)
        ? React.cloneElement(child, {}, stripPrefix(child.props.children)) : child;
    });
    children = <><span className="lesson-lo-badge">LO {objective[1]}</span>{" "}<span>{stripPrefix(children)}</span></>;
  }
  return React.createElement(tag, { ...props, className: ["lesson-heading", props.className].filter(Boolean).join(" "), tabIndex: -1, "data-lesson-heading": role }, children);
}

/** ReactMarkdown heading renderers. Original h1–h6 semantics remain unchanged. */
export const lessonHeadingComponents = Object.fromEntries(
  ["h1", "h2", "h3", "h4", "h5", "h6"].map((tag) => [
    tag,
    function MarkdownHeading(props) {
      return <LessonHeading {...props} tag={tag} />;
    },
  ]),
);

// LessonNavigationLink.jsx
/** Two-line navigation label with a full-text tooltip only when clipped.
 * @param {{text: string} & React.AnchorHTMLAttributes<HTMLAnchorElement>} props
 */
export function LessonNavigationLink({ text, ...linkProps }) {
  const label = useRef(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const element = label.current;
    const measure = () => setTruncated(element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [text]);

  return (
    <Tooltip title={truncated ? text : ""} describeChild arrow
      slotProps={{
        popper: { className: "lesson-navigation-tooltip", container: () => document.fullscreenElement || document.body },
        tooltip: { className: "lesson-navigation-tooltip-text" },
      }}>
      <a {...linkProps}><span ref={label} className="lesson-navigation-label">{text}</span></a>
    </Tooltip>
  );
}

// LessonTable.jsx
/**
 * A native Markdown table in a keyboard- and touch-scrollable region.
 * @param {{children: React.ReactNode, node?: object, className?: string}} props
 * `node` is ReactMarkdown's HAST metadata and must not be passed to the DOM.
 */
export function LessonTable({ children, node, className = "", ...props }) {
  const scrollRef = useRef(null);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const region = scrollRef.current;
    const check = () => setOverflows(region.scrollWidth > region.clientWidth + 1);
    const observer = new ResizeObserver(check);
    observer.observe(region);
    observer.observe(region.querySelector("table"));
    check();
    return () => observer.disconnect();
  }, [children]);
  return (
    <div className="lesson-table-block">
      {overflows && <p className="lesson-table-hint">Swipe or scroll horizontally to see all columns →</p>}
      <div
        ref={scrollRef}
        className="lesson-table-scroll"
        role="region"
        aria-label="Lesson table, scroll horizontally to view all columns"
        tabIndex={0}>
        <table {...props} className={`markdown-table ${className}`}>
          {children}
        </table>
      </div>
    </div>
  );
}

// useLessonReadingState.js
/** Open containing cards and navigate without losing keyboard focus.
 * @param {HTMLElement} element Lesson heading to reveal.
 */
export function revealLessonHeading(element, focusMode = false) {
  const selector = "details.lesson-section-card, details.related-questions-disclosure";
  let card = element.closest(selector);
  while (card) { card.open = true; card = card.parentElement?.closest(selector); }
  if (focusMode) {
    const targetCard = element.closest("details.lesson-section-card");
    if (targetCard) {
      targetCard.open = true;
      targetCard.closest(".lesson-reader")?.querySelectorAll("details.lesson-section-card").forEach((item) => {
        if (item !== targetCard) item.open = false;
      });
    }
  }
  const questionToggle = element.closest(".related-question-div")?.querySelector(".MuiAccordionSummary-root");
  if (questionToggle?.getAttribute("aria-expanded") === "false") questionToggle.click();
  requestAnimationFrame(() => {
    element.scrollIntoView({ block: "start" });
    element.focus({ preventScroll: true });
  });
}

/** Track the currently visible lesson heading for section navigation.
 * @param {{contentRef: {current: HTMLElement}, contentKey: string, sections: Array<{id: string, text: string, level: number, element: HTMLElement, contentKey: string}>}} options
 */
export function useLessonReadingState({ contentRef, contentKey, sections }) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const root = contentRef.current;
    if (!sections.length || sections[0].contentKey !== contentKey || !root.contains(sections[0].element)) return;
    let frame;
    let scrollParent = root.parentElement;
    while (scrollParent && !/(auto|scroll)/.test(getComputedStyle(scrollParent).overflowY)) scrollParent = scrollParent.parentElement;
    const update = () => {
      const bounds = scrollParent?.getBoundingClientRect();
      const top = Math.max(0, bounds?.top || 0) + 80;
      const bottom = Math.min(window.innerHeight, bounds?.bottom || window.innerHeight);
      const visible = sections.filter(({ element }) => {
        const card = element.closest("details.lesson-section-card");
        return element.getClientRects().length && (!card || card.open || element.parentElement?.matches("summary"));
      });
      let current = null;
      for (const entry of visible) {
        if (entry.element.getBoundingClientRect().top <= top) current = entry;
        else { if (!current && entry.element.getBoundingClientRect().top < bottom) current = entry; break; }
      }
      setActiveId(current?.id || "");
    };
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    const scroll = (event) => {
      if (event.target === document || event.target === scrollParent || event.target?.contains?.(root)) schedule();
    };
    root.addEventListener("toggle", schedule, true);
    document.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("toggle", schedule, true);
      document.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", schedule);
    };
  }, [contentRef, contentKey, sections]);

  return { activeId };
}

/** Collapsed navigation group for related-question links in the lesson outline. */
function RelatedQuestionsNavigation({ title, children }) {
  return (
    <details className="related-questions-navigation">
      <summary>{title}</summary>
      {children}
    </details>
  );
}

// LessonSectionNavigation.jsx
/** Unclipped section dropdown anchored to the left edge of its trigger.
 * @param {{sections: Array<{id: string, text: string, element: HTMLElement, level: number}>, activeId?: string}} props
 * level is the semantic heading depth, including numbered subheadings sharing an HTML tag.
 */
export function LessonSectionNavigation({ sections, activeId, studyMode = false }) {
  const trigger = useRef(null);
  const panel = useRef(null);
  const focused = useRef(false);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState(null);
  const [query, setQuery] = useState("");

  // Attach each heading to its nearest preceding parent; skipped levels add no empty rows.
  const tree = [];
  const parents = [];
  for (const section of sections) {
    const kind = section.level <= 3 ? "topic" : section.level === 4
      ? /^LO\s*\d+\b/i.test(section.text) ? "objective" : "section" : "subtopic";
    const item = { ...section, kind, children: [] };
    if (!section.isRelatedQuestion && parents.some((parent) => parent.isRelatedQuestions)) parents.length = 0;
    while (parents.length && parents[parents.length - 1].level >= item.level) parents.pop();
    (parents.length ? parents[parents.length - 1].children : tree).push(item);
    parents.push(item);
  }

  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  function filterSections(items) {
    return items.flatMap((item) => {
      if (terms.every((term) => item.text.toLocaleLowerCase().includes(term))) return [item];
      const children = filterSections(item.children);
      return children.length ? [{ ...item, children }] : [];
    });
  }
  const filtered = filterSections(tree);

  function renderLink(section, text = section.text) {
    const misconception = section.element?.closest('.lesson-callout-misconception');
    const isMisconceptionHeading = misconception?.querySelector('.lesson-heading') === section.element;
    return <LessonNavigationLink text={text} href={`#${section.id}`} data-section-kind={section.kind}
          data-section-callout={isMisconceptionHeading ? "misconception" : undefined}
          aria-current={section.id === activeId ? "location" : undefined} onClick={(event) => {
          event.preventDefault();
          setOpen(false);
          revealLessonHeading(section.element, studyMode);
        }} />;
  }

  function renderSections(items) {
    return <ul>{items.map((section) => (
      <li key={section.id}>
        {section.isRelatedQuestions ? (
          <RelatedQuestionsNavigation title={section.text}>
            {renderLink(section, "View related questions")}
            {section.children.length > 0 && renderSections(section.children)}
          </RelatedQuestionsNavigation>
        ) : <>
          {renderLink(section)}
          {section.children.length > 0 && renderSections(section.children)}
        </>}
      </li>
    ))}</ul>;
  }

  useEffect(() => {
    if (!open) return;
    let frame;
    const position = () => {
      const rect = trigger.current.getBoundingClientRect();
      const viewport = window.visualViewport;
      const width = viewport?.width || window.innerWidth;
      const height = viewport?.height || window.innerHeight;
      const leftEdge = viewport?.offsetLeft || 0;
      const topEdge = viewport?.offsetTop || 0;
      const panelWidth = Math.min(480, width - 24);
      const below = topEdge + height - rect.bottom - 20;
      const above = rect.top - topEdge - 20;
      const flip = below < 180 && above > below;
      const maxHeight = Math.max(44, Math.min(520, flip ? above : below));
      setPlacement({
        left: Math.max(leftEdge + 12, Math.min(rect.left, leftEdge + width - panelWidth - 12)),
        top: flip ? Math.max(topEdge + 12, rect.top - maxHeight - 8) : rect.bottom + 8,
        width: panelWidth, maxHeight,
      });
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(position); };
    const outside = (event) => {
      if (!trigger.current.contains(event.target) && !panel.current?.contains(event.target)) setOpen(false);
    };
    const keyboard = (event) => {
      if (event.key === "Escape") { setOpen(false); trigger.current.focus(); }
    };
    const fullscreen = () => setOpen(false);
    position();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    document.addEventListener("scroll", schedule, true);
    document.addEventListener("fullscreenchange", fullscreen);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("scroll", schedule, true);
      document.removeEventListener("fullscreenchange", fullscreen);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, [open]);

  useEffect(() => {
    if (!open) { focused.current = false; return; }
    if (placement && !focused.current) {
      panel.current?.querySelector("input")?.focus({ preventScroll: true });
      focused.current = true;
    }
  }, [open, placement]);

  useEffect(() => {
    if (!open || !placement) return;
    const input = panel.current?.querySelector("input[type='search']");
    if (input) {
      input.placeholder = "Search Sections";
      input.setAttribute("aria-label", "Search Sections");
    }
  }, [open, placement]);

  return (
    <div className="lesson-reader-navigation">
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={open ? id : undefined} aria-label="On this page"
        onClick={() => { setPlacement(null); setQuery(""); setOpen(!open); }}>
        <FormatListBulletedRoundedIcon className="lesson-navigation-marker-icon" aria-hidden="true" />
        On page <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && placement && createPortal(
        <nav id={id} ref={panel} className="lesson-section-panel" aria-label="Lesson sections" style={placement}>
          <div className="lesson-section-search">
            <input type="search" aria-label="Search lesson topics" placeholder="Search topics…" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="lesson-section-results">
            {filtered.length ? renderSections(filtered) : <p className="lesson-section-empty" role="status">No matching topics.</p>}
          </div>
        </nav>, document.fullscreenElement || document.body
      )}
    </div>
  );
}

// LessonReader.jsx
/** Match navigation to Markdown section levels, retaining numbered h5/h6 depth.
 * @param {HTMLElement} heading Rendered lesson heading.
 * @returns {number} Heading depth used for navigation nesting and styling.
 */
function lessonNavigationLevel(heading) {
  const level = Number(heading.tagName.slice(1));
  if (level <= 4) return level;
  return { section: 4, subsection: 5, detail: 6 }[heading.dataset.lessonHeading] || level;
}

const preferenceKey = "medsy-lesson-text-size";

/** Lesson controls with persistent text sizes and local section navigation.
 * @param {{children: React.ReactNode, contentKey: string, studyMode?: boolean}} props
 * contentKey identifies the lesson/page so navigation refreshes when its content changes.
 */
export function LessonReader({ children, contentKey, studyMode = false }) {
  const contentRef = useRef(null);
  const cardDefaults = useRef({ key: null, first: null, seen: new WeakSet() });
  const id = useId().replace(/:/g, "");
  const [size, setSize] = useState(0);
  const [sections, setSections] = useState([]);
  const [toolbar, setToolbar] = useState(null);
  const [cardCount, setCardCount] = useState(0);
  const [allExpanded, setAllExpanded] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const studyActiveCard = useRef(null);
  const reading = useLessonReadingState({ contentRef, contentKey, sections });

  function syncCardState() {
    const cards = [...contentRef.current.querySelectorAll("details.lesson-section-card")];
    setCardCount(cards.length);
    setAllExpanded(cards.length > 0 && cards.every((card) => card.open));
    const openIndex = cards.findIndex((card) => card.open);
    if (openIndex >= 0) setActiveCardIndex(openIndex);
  }

  useEffect(() => {
    const root = contentRef.current;
    const cards = [...root.querySelectorAll("details.lesson-section-card")];
    if (!studyMode || !cards.length) return;
    const active = studyActiveCard.current && root.contains(studyActiveCard.current)
      ? studyActiveCard.current
      : cards.find((card) => card.open) || cards[0];
    studyActiveCard.current = active;
    active.open = true;
    cards.forEach((card) => { if (card !== active) card.open = false; });
    root.querySelectorAll("details.related-questions-disclosure").forEach((section) => { section.open = false; });
    syncCardState();
  }, [studyMode, contentKey]);

  useEffect(() => {
    // The renderer nests another lesson container inside the page that owns the header.
    let scope = contentRef.current.parentElement;
    while (scope && !scope.querySelector("[data-lesson-reader-toolbar]")) {
      scope = scope.parentElement;
      if (scope === document.body) return;
    }
    if (!scope) return;
    const mobile = window.matchMedia("(max-width: 768px)");
    const locate = () => {
      const target = scope.querySelector(`[data-lesson-reader-toolbar="${mobile.matches ? "mobile" : "desktop"}"]`);
      setToolbar(target);
    };
    const observer = new MutationObserver(locate);
    observer.observe(scope, { childList: true, subtree: true });
    mobile.addEventListener("change", locate);
    locate();
    return () => { observer.disconnect(); mobile.removeEventListener("change", locate); };
  }, [contentKey]);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(preferenceKey));
      if (Number.isInteger(saved) && saved >= -1 && saved <= 3) setSize(Math.min(saved, 2));
    } catch { /* Reading remains available when browser storage is blocked. */ }
  }, []);

  useEffect(() => {
    const root = contentRef.current;
    let frame;
    const update = () => {
      if (cardDefaults.current.key !== contentKey ||
          (cardDefaults.current.first && !root.contains(cardDefaults.current.first))) {
        cardDefaults.current = { key: contentKey, first: null, seen: new WeakSet() };
      }
      for (const card of root.querySelectorAll("details.lesson-section-card")) {
        if (cardDefaults.current.seen.has(card)) continue;
        card.open = !cardDefaults.current.first;
        if (!cardDefaults.current.first) cardDefaults.current.first = card;
        cardDefaults.current.seen.add(card);
      }
      syncCardState();
      const headings = [...root.querySelectorAll(
        ".lesson-typography :is(h1,h2,h3,h4,h5,h6), .related-main-title, .relevant-questions-container .related-question-text"
      )].filter((heading) => {
        // Keep question links in their own group; answer headings never enter navigation.
        if (heading.matches(".related-main-title, .related-question-text")) return true;
        if (heading.closest(".relevant-questions-container, .type-relatedQuestions")) return false;
        return heading.closest(".lesson-section-card") || heading.getClientRects().length;
      });
      setSections(headings.map((heading, index) => {
        heading.id = `${id}-section-${index}`;
        const isRelatedQuestions = heading.matches(".related-main-title");
        const isRelatedQuestion = heading.matches(".related-question-text");
        if (isRelatedQuestions || isRelatedQuestion) heading.tabIndex = -1;
        return { id: heading.id, text: heading.textContent.trim(), element: heading, contentKey,
          isRelatedQuestions, isRelatedQuestion,
          level: isRelatedQuestions ? 3 : isRelatedQuestion ? 4 : lessonNavigationLevel(heading) };
      }));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    const onToggle = (event) => {
      const card = event.target;
      if (studyMode && card?.matches?.("details.lesson-section-card")) {
        if (card.open) {
          studyActiveCard.current = card;
          root.querySelectorAll("details.lesson-section-card").forEach((item) => {
            if (item !== card) item.open = false;
          });
        } else if (studyActiveCard.current === card) {
          card.open = true;
        }
      }
      syncCardState();
    };
    root.addEventListener("toggle", onToggle, true);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("toggle", onToggle, true);
    };
  }, [children, contentKey, id, studyMode]);

  function changeSize(next) {
    setSize(next);
    try { localStorage.setItem(preferenceKey, String(next)); } catch { /* Session-only fallback. */ }
  }

  function setAllCards(expand) {
    const cards = [...contentRef.current.querySelectorAll("details.lesson-section-card")];
    cards.forEach((card) => { card.open = expand; });
    syncCardState();
  }

  const controls = (
      <div className="lesson-reader-controls">
        <div className="lesson-reader-text-controls" role="group" aria-label="Lesson text size">
          <button type="button" disabled={size === -1} onClick={() => changeSize(size - 1)} aria-label="Decrease lesson text size">A−</button>
          <span aria-live="polite">{["Small", "Standard", "Large", "Larger"][size + 1]}</span>
          <button type="button" disabled={size === 2} onClick={() => changeSize(size + 1)} aria-label="Increase lesson text size">A+</button>
        </div>
        {sections.length > 0 && <LessonSectionNavigation sections={sections} activeId={reading.activeId} studyMode={studyMode} />}
        {studyMode && cardCount > 0 && <span className="lesson-reader-study-progress" aria-live="polite">Objective {activeCardIndex + 1} of {cardCount}</span>}
        {cardCount > 0 && !studyMode && (
          <div className="lesson-reader-view-toggle" role="group" aria-label="Section display">
            <button type="button" aria-label="List: collapse all sections" title="List: collapse all sections"
              aria-pressed={!allExpanded} aria-controls={`${id}-content`} onClick={() => setAllCards(false)}>
              <FormatListBulletedRoundedIcon aria-hidden="true" />
            </button>
            <button type="button" aria-label="Cards: expand all sections" title="Cards: expand all sections"
              aria-pressed={allExpanded} aria-controls={`${id}-content`} onClick={() => setAllCards(true)}>
              <ViewAgendaOutlinedIcon aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
  );

  return (
    <div className="lesson-reader" data-text-size={size} data-study-mode={studyMode || undefined}>
      {toolbar ? createPortal(controls, toolbar) : controls}
      <div ref={contentRef} id={`${id}-content`}>{children}</div>
    </div>
  );
}

// lessonSections.js
/** Convert a metadata paragraph into labeled rows, preserving inline formatting.
 * @param {object} node HAST paragraph containing Subject, Competency and its description.
 * @returns {object} Original paragraph or a semantic definition list.
 */
function lessonMetadataPanel(node) {
  if (node.tagName !== "p") return node;
  const text = (item) => item.value ?? (item.children || []).map(text).join("");
  const content = text(node);
  const fields = [...content.matchAll(/\b(Subject|Competency Description|Competency)\s*:/gi)];
  if (fields.length !== 3 || content.slice(0, fields[0].index).trim()
    || fields.map((field) => field[1].toLowerCase()).join("|") !== "subject|competency|competency description") return node;
  // Slice by text offsets so emphasis, links and other inline markup survive.
  const slice = (children, start, end) => {
    let offset = 0;
    return children.flatMap((child) => {
      const length = text(child).length;
      const from = Math.max(0, start - offset);
      const to = Math.min(length, end - offset);
      offset += length;
      if (from >= to) return [];
      return [{ ...child, ...(child.type === "text"
        ? { value: child.value.slice(from, to) }
        : { children: slice(child.children || [], from, to) }) }];
    });
  };
  const rows = fields.map((field, index) => {
    const start = field.index + field[0].length;
    const end = fields[index + 1]?.index ?? content.length;
    if (!content.slice(start, end).trim()) return null;
    return { type: "element", tagName: "div", properties: { className: ["lesson-metadata-row"] }, children: [
      { type: "element", tagName: "dt", properties: {}, children: [{ type: "text", value: ["Subject", "Competency", "Competency description"][index] }] },
      { type: "element", tagName: "dd", properties: {}, children: slice(node.children, start, end) },
    ] };
  });
  return rows.some((row) => !row) ? node : {
    type: "element", tagName: "dl", properties: { className: ["lesson-metadata-panel"] }, children: rows,
  };
}

/** Group Markdown sections into independent cards, retaining original content.
 * Each h3/h4 or explicit LO heading starts a card; deeper headings stay inside.
 * @returns {(tree: {children: Array<object>}) => void} Rehype transformer.
 */
export function lessonSections() {
  const text = (node) => node.value ?? (node.children || []).map(text).join("");
  const hasContent = (node) => node.type === "text" ? Boolean(node.value?.trim())
    : node.type === "element" && (/^(img|video|audio|iframe|svg|math)$/.test(node.tagName) || (node.children || []).some(hasContent));
  const level = (node) => /^h[1-6]$/.test(node.tagName || "") ? Number(node.tagName[1]) : 0;
  const startsCard = (node) => {
    const depth = level(node);
    return depth === 3 || depth === 4 || (depth > 0 && /^\s*(?:\d+[.)]\s*)?LO\s*\d+\s*[:.\-–—]/i.test(text(node)));
  };
  const kindOf = (title) => /clinical correlation|clinical integration/i.test(title) ? "clinical"
    : /common misconceptions/i.test(title) ? "misconception"
    : /exam high.yield facts/i.test(title) ? "exam" : null;
  return (tree) => {
    tree.children = tree.children.map(lessonMetadataPanel);
    const output = [];
    let cardCount = 0;
    for (let i = 0; i < tree.children.length; i++) {
      const heading = tree.children[i];
      const depth = level(heading);
      const kind = depth ? kindOf(text(heading)) : null;
      const isReferences = depth > 0 && /standard\s+academic\s+references/i.test(text(heading));
      const isSummary = depth > 0 && /^(?:\d+[.)]\s*)?summary\s*:?$/i.test(text(heading).trim());
      const isCard = startsCard(heading);
      if (!isCard && !kind) { output.push(heading); continue; }
      const body = [];
      while (i + 1 < tree.children.length) {
        const next = tree.children[i + 1];
        const nextDepth = level(next);
        if (nextDepth && (nextDepth <= depth || startsCard(next))) break;
        body.push(next);
        i++;
      }
      const calloutClasses = kind ? ["lesson-callout", `lesson-callout-${kind}`] : [];
      if (isSummary) {
        // Decorate explicit LO labels only; retain list semantics and all API content.
        for (const list of body.filter((node) => /^(ul|ol)$/.test(node.tagName))) {
          for (const item of list.children.filter((node) => node.tagName === "li")) {
            const first = item.children.find((node) => node.type !== "text" || node.value.trim());
            const label = first?.tagName === "p"
              ? first.children.find((node) => node.type !== "text" || node.value.trim()) : first;
            if (label?.tagName === "strong" && /^LO\s*\d+\s*:?$/i.test(text(label).trim())) {
              label.properties = { ...label.properties, className: [...(label.properties?.className || []), "lesson-summary-label"] };
            }
          }
        }
      }
      if (isCard && !body.some(hasContent)) {
        output.push(heading, ...body, {
          type: "element", tagName: "p", properties: { className: ["lesson-content-empty"] },
          children: [{ type: "text", value: "Content isn’t available yet" }],
        });
        continue;
      }
      if (isCard) {
        output.push({ type: "element", tagName: "details", properties: {
          className: ["lesson-section-card", ...calloutClasses, ...(isReferences ? ["lesson-reference-section"] : []), ...(isSummary ? ["lesson-summary-section"] : [])], open: cardCount++ === 0,
        }, children: [
          { type: "element", tagName: "summary", properties: {}, children: [heading] },
          { type: "element", tagName: "div", properties: { className: ["lesson-section-card-body"] }, children: body },
        ] });
      } else {
        output.push({ type: "element", tagName: "section", properties: {
          className: calloutClasses, "aria-label": text(heading),
        }, children: [heading, ...body] });
      }
    }
    tree.children = output;
  };
}

/** Plain CSS shared by lesson content and standalone image galleries. */
const lessonEnhancementStyles = `
/* Summary takeaways share the reference section's quiet dividers and green spine. */
.common-markdown-renderer-container .lesson-summary-section[open] > summary {
  border-bottom: 1px solid var(--primaryBorderColor);
  background: color-mix(in srgb, var(--lesson-heading-color) 4%, var(--commonContainerBackground));
}
.common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) {
  padding: 0 !important;
  margin: 0;
  list-style: none;
}
.common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) > li {
  position: relative;
  margin: 0 !important;
  padding: 16px 8px 16px 20px !important;
  min-width: 0;
  overflow-wrap: anywhere;
  line-height: 1.65;
}
.common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) > li + li {
  border-top: 1px solid var(--primaryBorderColor);
}
.common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) > li::before {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  inset-block: 20px;
  width: 3px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--lesson-heading-color) 45%, var(--commonContainerBackground));
}
.common-markdown-renderer-container .lesson-summary-section li > p { margin: 0; }
.common-markdown-renderer-container .lesson-summary-section li > p + p { margin-top: 8px; }
.common-markdown-renderer-container .lesson-summary-section .lesson-summary-label {
  display: inline-block;
  padding: 1px 8px;
  margin-inline-end: 8px;
  margin-block-end: 3px;
  border: 1px solid color-mix(in srgb, var(--lesson-heading-color) 22%, var(--commonContainerBackground));
  border-radius: 5px;
  background: color-mix(in srgb, var(--lesson-heading-color) 6%, var(--commonContainerBackground));
  color: var(--lesson-heading-color);
  font-weight: 600;
  white-space: nowrap;
}
@media (max-width: 600px) {
  .common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) > li { padding: 12px 0 12px 14px !important; }
  .common-markdown-renderer-container .lesson-summary-section .lesson-section-card-body > :is(ul, ol) > li::before { inset-block: 16px; }
}
.common-markdown-renderer-container .lesson-typography .lesson-metadata-panel {
  margin: 0 0 20px;
  padding: 4px 18px;
  border: 1px solid var(--primaryBorderColor);
  border-inline-start: 3px solid var(--lesson-heading-color);
  border-radius: 8px;
  background: var(--commonContainerBackground);
}
.common-markdown-renderer-container .lesson-metadata-row {
  display: grid;
  grid-template-columns: 11em minmax(0, 1fr);
  gap: 16px;
  padding-block: 12px;
  font-size: var(--lesson-body-size);
}
.common-markdown-renderer-container .lesson-metadata-row + .lesson-metadata-row {
  border-block-start: 1px solid var(--primaryBorderColor);
}
.common-markdown-renderer-container .lesson-metadata-row :is(dt, dd) {
  margin: 0;
  padding: 0;
  min-width: 0;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.common-markdown-renderer-container .lesson-metadata-row dt {
  color: var(--lesson-heading-color);
  font-weight: 600;
}
@media (max-width: 700px) {
  .common-markdown-renderer-container .lesson-typography .lesson-metadata-panel { padding-inline: 12px; }
  .common-markdown-renderer-container .lesson-metadata-row { grid-template-columns: minmax(0, 1fr); gap: 4px; }
}
/* Section hierarchy scoped to card bodies so toolbar and question headings stay intact. */
.common-markdown-renderer-container .lesson-section-card-body .lesson-heading[data-lesson-heading="subsection"] {
  margin: 24px 0 12px;
  padding-block-end: 8px;
  border-block-end: 1px solid var(--primaryBorderColor);
  font-weight: 600;
  line-height: 1.45;
}

.common-markdown-renderer-container .lesson-section-card-body .lesson-heading[data-lesson-heading="detail"] {
  margin: 18px 0 8px;
  padding: 0;
  border: 0;
  color: var(--commonBlackTextColor);
  font-weight: 600;
  line-height: 1.5;
}

.common-markdown-renderer-container .lesson-section-card-body > .lesson-heading:first-child {
  margin-block-start: 12px;
}

/* The reader size control must scale prose as well as its section headings. */
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-section-card-body :is(p, li),
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-callout :is(p, li) {
  font-size: var(--lesson-body-size) !important;
}

/* Legacy Markdown styles set fixed sizes on nested elements. Keep every part of
   lesson prose on the same reader scale, without affecting toolbar controls. */
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(p, li, td, th, blockquote, figcaption, caption, dt, dd) {
  font-size: var(--lesson-body-size) !important;
}

.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h1:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h1-size) !important;
}
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h2:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h2-size) !important;
}
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h3:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h3-size) !important;
}
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h4:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h4-size) !important;
}
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h5:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h5-size) !important;
}
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography h6:not(:where(.matchswap-main-container *, .single-mcq-container *, .conversational-analysis-container *)) {
  font-size: var(--lesson-h6-size) !important;
}

/* Inline prose follows its parent scale; mathematical layout keeps its own sizing. */
.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(p, li, td, th, blockquote, figcaption, caption, dt, dd, h1, h2, h3, h4, h5, h6) :is(strong, em, b, i, a, code) {
  font-size: inherit !important;
  line-height: inherit;
}

/* Give lesson bullets modest separation and comfortable spacing when text wraps. */
.common-markdown-renderer-container .lesson-typography.mark-down-container :is(ul, ol) {
  font-size: var(--lesson-body-size);
}
.common-markdown-renderer-container .lesson-typography.mark-down-container ol {
  /* Scale the marker gutter with the text, including nested and multi-digit lists. */
  padding-inline-start: 2.5em !important;
  list-style-position: outside;
}
.common-markdown-renderer-container .lesson-section-card-body > :is(ul, ol) {
  margin-block: 0 8px;
  padding-inline-start: 1.35em;
}

.common-markdown-renderer-container .lesson-section-card-body :is(ul, ol) > li {
  margin-block: 0 !important;
  padding-block: 0 !important;
  line-height: 1.6;
}

.common-markdown-renderer-container .lesson-section-card-body :is(ul, ol) > li + li {
  margin-block-start: 0.3em !important;
}

.common-markdown-renderer-container .lesson-section-card-body > p:has(+ :is(ul, ol)) {
  margin-block-end: 4px;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > p.lesson-content-empty {
  padding: 14px 16px;
  margin: 8px 0 20px;
  border: 1px dashed var(--primaryBorderColor);
  border-radius: 8px;
  background: var(--secondaryBackgroundColor);
  color: var(--secondaryTextColor);
  font-size: var(--lesson-body-size, 1rem);
  line-height: 1.6;
}

.lesson-reader[data-study-mode] .lesson-reader-study-progress {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 7px 12px;
  border: 1px solid var(--primaryBorderColor);
  border-radius: 8px;
  background: var(--secondaryBackgroundColor);
  color: var(--primaryTextColor);
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
}

.lesson-reader[data-study-mode] .lesson-section-card {
  margin-block: 16px;
}

.lesson-reader[data-study-mode] .lesson-section-card[open] {
  border-color: var(--primaryTextColor);
  box-shadow: 0 8px 24px color-mix(in srgb, var(--primaryTextColor) 10%, transparent);
}

.lesson-reader[data-study-mode] .lesson-section-card-body {
  padding-block-end: 24px;
}

.lesson-reader[data-study-mode] .related-questions-disclosure {
  margin-block: 16px;
}

@media (max-width: 768px) {
  .lesson-reader[data-study-mode] .lesson-reader-study-progress { min-height: 44px; }
}


/* Prominent but familiar lesson navigation in the reader toolbar. */
:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 14px;
  border: 1px solid var(--primaryTextColor);
  border-radius: 8px;
  background: var(--primaryTextColor);
  box-shadow: 0 3px 8px color-mix(in srgb, var(--primaryTextColor) 24%, transparent);
  color: var(--commonContainerBackground);
  font: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease, box-shadow 160ms ease;
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button:hover,
:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button[aria-expanded="true"] {
  border-color: var(--darkGreenTextColor, var(--primaryTextColor));
  background: var(--darkGreenTextColor, var(--primaryTextColor));
  box-shadow: 0 5px 12px color-mix(in srgb, var(--primaryTextColor) 30%, transparent);
}

nav.lesson-section-panel {
  padding: 12px;
  border-color: var(--primaryTextColor);
  box-shadow: 0 12px 28px color-mix(in srgb, var(--primaryTextColor) 18%, transparent);
}

nav.lesson-section-panel .lesson-section-search {
  margin-block-end: 6px;
}

nav.lesson-section-panel a {
  min-height: 48px;
  padding: 12px 14px;
}

nav.lesson-section-panel .lesson-section-search input {
  border: 2px solid var(--primaryTextColor);
}

nav.lesson-section-panel .lesson-section-search input::placeholder {
  color: var(--secondaryTextColor);
  opacity: 1;
}

@media (max-width: 768px) {
  :is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button {
    min-height: 44px;
  }
}

/* Floating marker style for the lesson's section navigator. */
:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button {
  min-height: 44px;
  padding: 5px 12px 5px 6px;
  border-color: color-mix(in srgb, var(--primaryTextColor) 34%, var(--primaryBorderColor));
  border-radius: 12px;
  background: var(--commonContainerBackground);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--primaryTextColor) 12%, transparent);
  color: var(--primaryTextColor);
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-navigation-marker-icon {
  box-sizing: content-box;
  width: 19px;
  height: 19px;
  padding: 6px;
  border-radius: 8px;
  background: var(--primaryTextColor);
  color: var(--commonContainerBackground);
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button:hover {
  border-color: var(--primaryTextColor);
  background: color-mix(in srgb, var(--primaryTextColor) 5%, var(--commonContainerBackground));
  box-shadow: 0 6px 16px color-mix(in srgb, var(--primaryTextColor) 18%, transparent);
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button[aria-expanded="true"] {
  border-color: var(--primaryTextColor);
  background: var(--primaryTextColor);
  color: var(--commonContainerBackground);
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button[aria-expanded="true"] .lesson-navigation-marker-icon {
  background: color-mix(in srgb, var(--commonContainerBackground) 18%, transparent);
  color: inherit;
}

/* High-visibility treatment for a primary lesson-navigation action. */
:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button {
  gap: 4px;
  justify-content: center;
  min-height: 32px;
  padding: 3px 8px;
  width: 100px;
  white-space: nowrap;
  border-color: var(--primaryTextColor);
  background: linear-gradient(135deg, var(--primaryTextColor), #15533d);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--primaryTextColor) 12%, transparent), 0 6px 16px color-mix(in srgb, var(--primaryTextColor) 28%, transparent);
  color: var(--commonContainerBackground);
  font-size: 0.8125rem;
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-navigation-marker-icon {
  height: 16px;
  padding: 0;
  width: 16px;
  color: inherit;
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button:hover,
:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button[aria-expanded="true"] {
  background: linear-gradient(135deg, #15533d, var(--primaryTextColor));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--secondaryBorderColor) 30%, transparent), 0 8px 18px color-mix(in srgb, var(--primaryTextColor) 36%, transparent);
}

:is(.lesson-reader, .second-header, .mobile-view-btn-container) .lesson-reader-navigation > button[aria-expanded="true"] .lesson-navigation-marker-icon {
  background: color-mix(in srgb, var(--commonContainerBackground) 18%, transparent);
  color: inherit;
}


`;


const relatedQuestionsNavigationStyles = `
.related-questions-navigation > summary {
  padding: 10px 12px;
  border-radius: 6px;
  color: var(--commonBlackTextColor);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.related-questions-navigation > summary:focus-visible {
  outline: 2px solid var(--primaryTextColor);
  outline-offset: -2px;
}

`;

export function LessonStyles() {
  return <style data-medsy-lesson-styles>{lessonSupplementalStyles + lessonStyles + lessonEnhancementStyles + relatedQuestionsNavigationStyles}</style>;
}

/** Original assessment SVG embedded so this module contains every new asset. */
export const sidebarAssessmentIcon = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%2212%2011%2024%2024%22%20fill%3D%22none%22%3E%0A%20%20%3Cmask%20id%3D%22mask0_6062_5026%22%20style%3D%22mask-type%3Aalpha%22%20maskUnits%3D%22userSpaceOnUse%22%20x%3D%2212%22%20y%3D%2211%22%20width%3D%2224%22%20height%3D%2224%22%3E%0A%20%20%20%20%3Crect%20x%3D%2212%22%20y%3D%2211%22%20width%3D%2224%22%20height%3D%2224%22%20fill%3D%22%23D9D9D9%22%2F%3E%0A%20%20%3C%2Fmask%3E%0A%20%20%3Cg%20mask%3D%22url(%23mask0_6062_5026)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M28.8228%2030.5583L27.7766%2029.7966L29.3343%2027.6793L26.8131%2026.8658L27.2438%2025.6218L29.7303%2026.4506V23.8043H31.0303V26.4506L33.5168%2025.6218L33.9476%2026.8658L31.4266%2027.6793L32.9843%2029.7966L31.9286%2030.5583L30.3803%2028.4313L28.8228%2030.5583ZM17.7093%2030.9006C17.2708%2030.9006%2016.8932%2030.7423%2016.5766%2030.4256C16.2599%2030.1089%2016.1016%2029.7313%2016.1016%2029.2928V16.7083C16.1016%2016.2582%2016.2599%2015.8777%2016.5766%2015.5668C16.8932%2015.256%2017.2708%2015.1006%2017.7093%2015.1006H30.2938C30.744%2015.1006%2031.1245%2015.2551%2031.4353%2015.5641C31.7461%2015.8733%2031.9016%2016.2516%2031.9016%2016.6991V21.5468C31.6951%2021.4892%2031.481%2021.4458%2031.2593%2021.4168C31.0375%2021.388%2030.8182%2021.3736%2030.6016%2021.3736V16.7083C30.6016%2016.6185%2030.5727%2016.5448%2030.5151%2016.4871C30.4574%2016.4294%2030.3836%2016.4006%2030.2938%2016.4006H17.7093C17.6195%2016.4006%2017.5457%2016.4294%2017.4881%2016.4871C17.4304%2016.5448%2017.4016%2016.6185%2017.4016%2016.7083V24.5083H21.6016C21.6079%2025.2045%2021.8611%2025.7885%2022.3611%2026.2603C22.8611%2026.732%2023.4624%2026.9512%2024.1651%2026.9178C24.1471%2027.136%2024.1394%2027.3531%2024.1421%2027.5691C24.1446%2027.7849%2024.151%2028.0044%2024.1613%2028.2276C23.3406%2028.2571%2022.6041%2028.0478%2021.9516%2027.5996C21.2991%2027.1516%2020.8091%2026.5545%2020.4818%2025.8083H17.4016V29.2928C17.4016%2029.3827%2017.4304%2029.4564%2017.4881%2029.5141C17.5457%2029.5718%2017.6195%2029.6006%2017.7093%2029.6006H24.6073C24.6843%2029.8441%2024.7824%2030.0684%2024.9016%2030.2736C25.0207%2030.4788%2025.1528%2030.6878%2025.2978%2030.9006H17.7093ZM17.7093%2029.6006H17.4016H24.6073H17.7093ZM19.4516%2019.7391H28.5516V18.4391H19.4516V19.7391ZM19.4516%2022.5276H26.2958C26.4906%2022.3788%2026.7146%2022.2377%2026.9678%2022.1043C27.221%2021.971%2027.4732%2021.8621%2027.7246%2021.7776V21.2276H19.4516V22.5276Z%22%20fill%3D%22%23D59234%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%3C%2Fsvg%3E%0A";

const lessonStyles = `/* lessonTypography.css */
/* Scoped to Markdown prose; embedded quizzes and other widgets keep their styles. */
.common-markdown-renderer-container .mark-down-container.lesson-typography {
  /* One width-based scale for prose, cards and callouts; short screens never shrink text. */
  --lesson-body-base: clamp(1.0625rem, calc(0.96875rem + 0.25vw), 1.125rem);
  --lesson-h1-base: clamp(1.5625rem, calc(1.375rem + 0.5vw), 1.6875rem);
  --lesson-h2-base: clamp(1.4375rem, calc(1.25rem + 0.5vw), 1.5625rem);
  --lesson-h3-base: clamp(1.3125rem, calc(1.125rem + 0.5vw), 1.4375rem);
  --lesson-h4-base: clamp(1.1875rem, calc(1rem + 0.5vw), 1.3125rem);
  --lesson-h5-base: clamp(1.125rem, calc(1.03125rem + 0.25vw), 1.1875rem);
  --lesson-h6-base: clamp(1.09375rem, calc(1rem + 0.25vw), 1.15625rem);
  --lesson-body-size: calc(var(--lesson-body-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h1-size: calc(var(--lesson-h1-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h2-size: calc(var(--lesson-h2-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h3-size: calc(var(--lesson-h3-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h4-size: calc(var(--lesson-h4-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h5-size: calc(var(--lesson-h5-base) + var(--lesson-font-adjust, 0rem));
  --lesson-h6-size: calc(var(--lesson-h6-base) + var(--lesson-font-adjust, 0rem));
  --lesson-heading-color: var(--primaryTextColor);
  min-width: 0;
  padding: clamp(1rem, calc(0.75rem + 0.5vw + 0.5vh), 1.5rem);
}

[data-theme="dark"] .common-markdown-renderer-container .mark-down-container.lesson-typography {
  --lesson-heading-color: var(--secondaryBorderColor);
}

.common-markdown-renderer-container .lesson-typography.mark-down-container .lesson-heading {
  color: var(--lesson-heading-color);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: normal;
  text-transform: none;
  overflow-wrap: anywhere;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > .lesson-heading { margin: 1.2em 0 0.25em; }

.common-markdown-renderer-container .lesson-typography.mark-down-container h1.lesson-heading { font-size: var(--lesson-h1-size); }
.common-markdown-renderer-container .lesson-typography.mark-down-container h2.lesson-heading { font-size: var(--lesson-h2-size); }
.common-markdown-renderer-container .lesson-typography.mark-down-container h3.lesson-heading { font-size: var(--lesson-h3-size); }
.common-markdown-renderer-container .lesson-typography.mark-down-container h4.lesson-heading { font-size: var(--lesson-h4-size); }
.common-markdown-renderer-container .lesson-typography.mark-down-container h5.lesson-heading { font-size: var(--lesson-h5-size); }
.common-markdown-renderer-container .lesson-typography.mark-down-container h6.lesson-heading { font-size: var(--lesson-h6-size); }

/* Separate level-four sections without changing their heading text or semantics. */
.common-markdown-renderer-container .lesson-typography.mark-down-container > h4 {
  border-top: 1px solid var(--primaryBorderColor);
  border-top-color: color-mix(in srgb, var(--primaryBorderColor) 80%, transparent);
  background-image: linear-gradient(
    90deg,
    color-mix(in srgb, var(--lesson-heading-color) 50%, transparent),
    transparent
  );
  background-size: 3rem 2px;
  background-position: left top;
  background-repeat: no-repeat;
  padding-top: clamp(1rem, 2vh, 1.5rem);
  margin-block: 1.4em 0.4em;
  font-weight: 600;
  text-wrap: pretty;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(h1, h2, h3, h4, h5, h6):first-child {
  margin-top: 0;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container .lesson-heading :is(strong, a) {
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > p,
.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(ul, ol) li {
  color: var(--commonBlackTextColor);
  font-size: var(--lesson-body-size);
  font-weight: 400;
  line-height: 1.75;
  letter-spacing: normal;
  overflow: visible;
  overflow-wrap: anywhere;
  margin: 0 0 0.6em;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(ul, ol) {
  margin: 0 0 0.5em;
  padding-inline-start: 1.5em;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(ul, ol) li {
  padding-block: 0.2em;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(ul, ol) li p {
  font-size: inherit;
  line-height: inherit;
  letter-spacing: normal;
  overflow: visible;
  margin-block: 0;
}

.common-markdown-renderer-container .lesson-typography.mark-down-container > :is(p, ul, ol) a {
  font-size: inherit;
  line-height: inherit;
  letter-spacing: normal;
}

@media (max-width: 600px) {
  .common-markdown-renderer-container .mark-down-container.lesson-typography {
    padding: 12px;
    margin-right: 0;
  }
}

/* lessonMobileLayout.css */
/* Compact only mobile lesson-content pages, preserving the existing cards and gallery. */
@media (max-width: 600px) {
  .lesson-notes-main-contioner:has(.lesson-typography) {
    padding-inline: 8px;
  }

  .lesson-notes-main-contioner:has(.lesson-typography) .second-header {
    padding-top: 8px;
  }

  .lesson-notes-main-contioner .lesson-notes-body-container:has(.lesson-typography) {
    padding-block: 8px;
    /* Recover the 24px removed above the content; retain room for the chat bar.
       !important overrides the legacy mobile height rule. */
    height: calc(100vh - 246px) !important;
    height: calc(100dvh - 246px) !important;
  }
}

/* LessonHeading.css */
/* Numbering takes precedence when the API reuses the same Markdown heading level. */
.common-markdown-renderer-container .lesson-lo-badge {
  display: inline-block;
  padding: 4px 8px;
  margin-inline-end: 6px;
  border-radius: 6px;
  border: 1px solid color-mix(in srgb, var(--lesson-heading-color) 25%, transparent);
  background: color-mix(in srgb, var(--lesson-heading-color) 8%, transparent);
  font-size: 0.72em;
  font-weight: 600;
  line-height: 1.5;
  vertical-align: middle;
  white-space: nowrap;
}
.common-markdown-renderer-container .lesson-typography.mark-down-container .lesson-heading[data-lesson-heading="section"] {
  font-size: var(--lesson-h4-size);
}

.common-markdown-renderer-container .lesson-typography.mark-down-container .lesson-heading[data-lesson-heading="subsection"] {
  font-size: var(--lesson-h5-size);
}

.common-markdown-renderer-container .lesson-typography.mark-down-container .lesson-heading[data-lesson-heading="detail"] {
  font-size: var(--lesson-h6-size);
}

/* LessonTable.css */
.common-markdown-renderer-container .lesson-table-scroll {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: auto;
  scrollbar-color: var(--primaryTextColor) var(--commonContainerBackground);
  font-size: var(--lesson-body-size, 1.125rem);
  line-height: 1.65;
}

.common-markdown-renderer-container .lesson-table-scroll:focus-visible {
  outline: 2px solid var(--primaryTextColor);
  outline-offset: 2px;
}

.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table {
  display: table;
  width: 100%;
  max-width: none;
  overflow: visible;
  table-layout: auto;
  font-size: inherit;
  line-height: inherit;
}

.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table :is(th, td) {
  /* Override the legacy table cell font size without reducing readability. */
  font-size: inherit !important;
  min-width: 10rem;
  max-width: 24rem;
  padding: 12px;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: normal;
  overflow: visible;
  text-overflow: clip;
  vertical-align: top;
}

.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table th {
  color: var(--lesson-heading-color, var(--primaryTextColor));
}

.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table :is(p, a) {
  font-size: inherit;
  line-height: inherit;
}
.lesson-table-block { min-width: 0; max-width: 100%; }
.common-markdown-renderer-container .lesson-table-block .lesson-table-hint { font-size: 1rem; line-height: 1.5; color: var(--commonBlackTextColor); margin: 0 0 8px; }
.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table thead { background: color-mix(in srgb, var(--lesson-heading-color) 8%, var(--commonContainerBackground)); }
.common-markdown-renderer-container .lesson-table-scroll > table.markdown-table tbody tr:nth-child(even) { background: color-mix(in srgb, var(--lesson-heading-color) 3%, var(--commonContainerBackground)); }

/* LessonReader.css */
.lesson-reader { --lesson-font-adjust: 0rem; min-width: 0; }
.lesson-reader[data-text-size="1"] { --lesson-font-adjust: 0.125rem; }
.lesson-reader[data-text-size="2"] { --lesson-font-adjust: 0.25rem; }
.lesson-reader[data-text-size="-1"] { --lesson-font-adjust: -0.125rem; }
.lesson-reader-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; width: 100%; min-width: 0; box-sizing: border-box; color: var(--commonBlackTextColor); }
.lesson-reader > .lesson-reader-controls { position: sticky; top: 0; z-index: 30; margin-bottom: 12px; padding-block: 8px; background: var(--secondaryBackgroundColor); border-bottom: 1px solid var(--primaryBorderColor); }
.lesson-reader-text-controls { display: flex; align-items: center; gap: 4px; font-size: 0.875rem; }
.lesson-reader-text-controls span { min-width: 4.5em; text-align: center; }
.lesson-reader-text-controls button { min-width: 36px; min-height: 36px; border: 1px solid var(--primaryBorderColor); border-radius: 8px; background: var(--commonContainerBackground); color: var(--primaryTextColor); font: inherit; font-weight: 600; cursor: pointer; }
.lesson-reader-text-controls button:disabled { opacity: 0.45; cursor: default; }
.lesson-reader-view-toggle { display: inline-flex; flex-shrink: 0; margin-inline-start: auto; padding: 2px; gap: 2px; border: 1px solid var(--primaryBorderColor); border-radius: 8px; background: var(--commonContainerBackground); }
.lesson-reader-view-toggle button { display: grid; place-items: center; min-width: 36px; min-height: 30px; padding: 3px 6px; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--commonBlackTextColor); cursor: pointer; }
.lesson-reader-view-toggle button svg { font-size: 20px; }
.lesson-reader-view-toggle button:hover { background: color-mix(in srgb, var(--primaryTextColor) 7%, var(--commonContainerBackground)); }
.lesson-reader-view-toggle button[aria-pressed="true"] { color: var(--primaryTextColor); border-color: var(--primaryTextColor); background: color-mix(in srgb, var(--primaryTextColor) 12%, var(--commonContainerBackground)); }
[data-theme="dark"] .lesson-reader-view-toggle button[aria-pressed="true"] { color: var(--secondaryBorderColor); border-color: var(--secondaryBorderColor); }
.lesson-reader-controls :is(button, summary, a):focus-visible { outline: 2px solid var(--secondaryBorderColor); outline-offset: 2px; }
.lesson-reader :is(h1,h2,h3,h4,h5,h6) { scroll-margin-top: 72px; }
.lesson-reader :is(h1,h2,h3,h4,h5,h6):focus-visible { outline: 2px solid var(--secondaryBorderColor); outline-offset: 4px; }
.lesson-reader-toolbar-slot:empty { display: none; }
.lesson-reader-toolbar-slot:not(:empty) { flex: 1 1 auto; min-width: 0; }
.second-header:has(.lesson-reader-toolbar-slot:not(:empty)) { gap: 12px; }
.second-header:has(.lesson-reader-toolbar-slot:not(:empty)) .second-header-left-container { width: auto; min-width: 0; flex: 1; flex-wrap: wrap; align-items: center; }
.second-header:has(.lesson-reader-controls) .learn-module-wrapper { width: auto; }
.second-header:has(.lesson-reader-controls) .learn-module-wrapper:has(.current-active-title) { flex-basis: 100%; }
.second-header:has(.lesson-reader-controls) .second-header-right-container { flex-shrink: 0; align-self: center; }
@media (max-width: 1100px) {
  .second-header:has(.lesson-reader-controls) { flex-wrap: wrap; }
  .second-header:has(.lesson-reader-controls) .second-header-left-container { flex-basis: 100%; }
  .second-header:has(.lesson-reader-controls) .second-header-right-container { margin-inline-start: auto; }
}
@media (max-width: 768px) {
  .lesson-reader-controls { flex-wrap: wrap; gap: 6px; }
  .mobile-view-btn-container .lesson-reader-toolbar-slot:not(:empty) { flex-basis: 100%; }
  .lesson-reader-text-controls button { min-width: 44px; min-height: 44px; }
  .lesson-reader-text-controls span { min-width: 4.5em; }
  .lesson-reader-view-toggle button { min-width: 44px; min-height: 44px; }
  .mobile-view-btn-container:has(.lesson-reader-controls) { flex-wrap: wrap; gap: 8px; padding-block: 8px; }
  .mobile-view-btn-container:has(.lesson-reader-controls) .learn-text { display: none; }
  .mobile-view-btn-container:has(.lesson-reader-controls) .mobile-view-btns-wrapper { gap: 6px; }
}


.second-header:has(.lesson-reader-controls), .mobile-view-btn-container:has(.lesson-reader-controls) { position: sticky; top: 0; z-index: 30; background: var(--secondaryBackgroundColor); }
[data-theme="dark"] .lesson-reader-text-controls button { color: var(--secondaryBorderColor); }

/* LessonNavigationLink.css */
.lesson-navigation-label {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.lesson-navigation-tooltip.MuiTooltip-popper { z-index: 3600; }
.lesson-navigation-tooltip .lesson-navigation-tooltip-text {
  max-width: min(360px, calc(100vw - 32px));
  padding: 8px 12px;
  font-size: 0.9375rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

/* LessonSectionNavigation.css */
.lesson-reader-navigation { order: -1; flex: none; }
.lesson-reader-navigation > button { display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 7px 12px; border: 1px solid var(--primaryBorderColor); border-radius: 8px; background: var(--commonContainerBackground); color: var(--commonBlackTextColor); font: inherit; font-size: 0.9375rem; cursor: pointer; white-space: nowrap; }
.lesson-reader-navigation > button[aria-expanded="true"] { border-color: var(--secondaryBorderColor); }
.lesson-section-panel { position: fixed; z-index: 3500; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; padding: 8px; border: 1px solid var(--primaryBorderColor); border-radius: 10px; background: var(--commonContainerBackground); box-shadow: 0 8px 24px #00000018; }
.lesson-section-results { flex: 1 1 auto; min-height: 0; min-width: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; scrollbar-gutter: stable; }
.lesson-section-panel a { display: block; min-height: 44px; box-sizing: border-box; padding: 10px 12px; border-radius: 6px; color: var(--primaryTextColor); font-size: 1rem; line-height: 1.5; overflow-wrap: anywhere; text-decoration: none; }
.lesson-section-panel a:hover { background: color-mix(in srgb, var(--primaryTextColor) 7%, transparent); }
.lesson-section-panel ul { list-style: none; margin: 0; padding: 0; min-width: 0; }
.lesson-section-panel li { margin: 0; padding: 0; }
.lesson-section-panel ul ul { margin-inline-start: 12px; padding-inline-start: 8px; border-inline-start: 1px solid var(--primaryBorderColor); }
.lesson-section-panel { --section-nav-accent: var(--primaryTextColor); }
.lesson-section-panel a[data-section-kind="topic"] { color: var(--section-nav-accent); font-weight: 700; }
.lesson-section-panel a:is([data-section-kind="section"], [data-section-kind="objective"]) { margin-block: 4px; color: var(--section-nav-accent); font-weight: 700; border-inline-start: 3px solid var(--section-nav-accent); background: color-mix(in srgb, var(--section-nav-accent) 8%, var(--commonContainerBackground)); }
.lesson-section-panel a:is([data-section-kind="section"], [data-section-kind="objective"]):hover { background: color-mix(in srgb, var(--section-nav-accent) 14%, var(--commonContainerBackground)); }
.lesson-section-panel a[data-section-kind="subtopic"] { color: var(--commonBlackTextColor); font-weight: 400; }
.lesson-section-results > ul > li + li { margin-top: 4px; }
.lesson-section-panel a:focus-visible { outline: 2px solid var(--secondaryBorderColor); outline-offset: -2px; }
[data-theme="dark"] .lesson-section-panel { --section-nav-accent: var(--secondaryBorderColor); }
.lesson-section-panel a[aria-current="location"] { box-shadow: inset 0 0 0 2px var(--section-nav-accent); background: color-mix(in srgb, var(--section-nav-accent) 12%, var(--commonContainerBackground)); font-weight: 700; }
.lesson-section-panel a[data-section-callout="misconception"] {
  border-inline-start: 3px dashed #a87519;
  background: color-mix(in srgb, #a87519 5%, var(--commonContainerBackground));
}
.lesson-section-panel a[data-section-callout="misconception"]:hover {
  background: color-mix(in srgb, #a87519 10%, var(--commonContainerBackground));
}
.lesson-section-panel a[data-section-callout="misconception"][aria-current="location"] {
  box-shadow: inset 0 0 0 2px #a87519;
}
.lesson-section-search { flex: 0 0 auto; min-width: 0; padding-block: 4px 8px; background: var(--commonContainerBackground); }
.lesson-section-search input { width: 100%; min-height: 44px; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--primaryBorderColor); border-radius: 6px; background: var(--commonContainerBackground); color: var(--commonBlackTextColor); font: inherit; font-size: 1rem; }
.lesson-section-search input:focus-visible { outline: 2px solid var(--section-nav-accent); outline-offset: -2px; }
.lesson-section-empty { padding: 12px; color: var(--commonBlackTextColor); font-size: 1rem; }
@media (max-width: 768px) { .lesson-reader-navigation > button { min-height: 44px; padding-inline: 8px; } }

/* lessonCallouts.css */
.common-markdown-renderer-container .lesson-callout {
  --callout-accent: var(--lesson-heading-color);
  margin-block: 16px;
  padding: clamp(12px, 2vw, 20px);
  border: 1px solid var(--primaryBorderColor);
  border-inline-start: 3px solid var(--callout-accent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--callout-accent) 5%, var(--commonContainerBackground));
}
.common-markdown-renderer-container .lesson-callout-misconception { --callout-accent: #a87519; border-inline-start-style: dashed; }
.common-markdown-renderer-container .lesson-callout-exam { --callout-accent: var(--secondaryBorderColor); border-inline-start-width: 5px; }
.common-markdown-renderer-container .lesson-callout > :is(h1,h2,h3,h4,h5,h6) { color: var(--lesson-heading-color); font-weight: 600; line-height: 1.4; text-transform: none; margin: 0 0 12px; }
.common-markdown-renderer-container .lesson-callout :is(p,li) { font-size: var(--lesson-body-size); line-height: 1.75; letter-spacing: normal; color: var(--commonBlackTextColor); overflow: visible; }
.common-markdown-renderer-container .lesson-callout a { font-size: inherit; line-height: inherit; }
.common-markdown-renderer-container .lesson-callout > h4 { border-top: 1px solid var(--primaryBorderColor); padding-top: 16px; }
.common-markdown-renderer-container .lesson-callout :is(h1,h2,h3,h4,h5,h6) strong { font-size: inherit; font-weight: inherit; }

/* lessonSectionCards.css */
.common-markdown-renderer-container .mark-down-container.lesson-typography:has(> .lesson-section-card:first-child) {
  padding: 0;
  box-shadow: none;
  background: transparent;
}
.common-markdown-renderer-container .lesson-typography .lesson-section-card {
  margin-block: 0 2px;
  padding: 0;
  border: 1px solid var(--primaryBorderColor);
  border-radius: 10px;
  background: var(--commonContainerBackground);
}
.common-markdown-renderer-container .lesson-typography .lesson-section-card[open] {
  border-color: color-mix(in srgb, var(--lesson-heading-color) 40%, var(--primaryBorderColor));
}
.common-markdown-renderer-container .lesson-section-card > summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 48px;
  padding: clamp(12px, 2vw, 20px);
  cursor: pointer;
  list-style: none;
  border-radius: 9px;
}
.common-markdown-renderer-container .lesson-section-card > summary::-webkit-details-marker { display: none; }
.common-markdown-renderer-container .lesson-section-card > summary::after {
  content: "";
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
  color: var(--lesson-heading-color, var(--primaryTextColor));
}
.common-markdown-renderer-container .lesson-section-card[open] > summary::after { transform: rotate(225deg); }
.common-markdown-renderer-container .lesson-section-card > summary:focus-visible {
  outline: 2px solid var(--secondaryBorderColor);
  outline-offset: 2px;
}
.common-markdown-renderer-container .lesson-section-card > summary:hover {
  background: color-mix(in srgb, var(--lesson-heading-color) 4%, transparent);
}
.common-markdown-renderer-container .lesson-section-card > summary > :is(h3, h4) {
  margin: 0;
  padding: 0;
  min-width: 0;
  border: 0;
  background: none;
  color: var(--lesson-heading-color);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: normal;
  text-transform: none;
  overflow-wrap: anywhere;
}
.common-markdown-renderer-container .lesson-section-card-body { padding: 0 clamp(12px, 2vw, 20px) 16px; }
.common-markdown-renderer-container .lesson-section-card-body > :is(p,ul,ol) { margin-block: 0 12px; }
.common-markdown-renderer-container .lesson-section-card-body :is(p,li) {
  font-size: var(--lesson-body-size);
  line-height: 1.75;
  letter-spacing: normal;
  color: var(--commonBlackTextColor);
  overflow: visible;
}
.common-markdown-renderer-container .lesson-section-card-body a { font-size: inherit; line-height: inherit; }
.common-markdown-renderer-container .lesson-section-card-body > :is(h5,h6) {
  margin-block: 20px 10px;
  color: var(--lesson-heading-color);
  line-height: 1.4;
  text-transform: none;
}
.common-markdown-renderer-container .lesson-typography .lesson-section-card.lesson-callout {
  border-inline-start: 3px solid var(--callout-accent);
  background: color-mix(in srgb, var(--callout-accent) 5%, var(--commonContainerBackground));
}
.common-markdown-renderer-container .lesson-typography .lesson-section-card.lesson-callout-misconception { border-inline-start-style: dashed; }

/* lessonQuestions.css */
.common-markdown-renderer-container .relevant-questions-container .related-question-div .MuiAccordionSummary-root { min-height: 44px; padding: 12px; gap: 8px; align-items: flex-start; }
.common-markdown-renderer-container .relevant-questions-container .related-question-div .MuiAccordionSummary-content { min-width: 0; padding: 0 !important; margin: 0 !important; }
.common-markdown-renderer-container .relevant-questions-container .related-question-div .related-question-text { font-size: var(--lesson-body-size, 1.125rem) !important; padding: 0 !important; margin: 0; line-height: 1.6; overflow: visible; }
.common-markdown-renderer-container .relevant-questions-container .related-question-div .MuiAccordionSummary-expandIconWrapper { flex-shrink: 0; margin-top: 4px; }
.common-markdown-renderer-container .relevant-questions-container .related-question-div.Mui-expanded { border-color: var(--secondaryBorderColor) !important; }
.common-markdown-renderer-container .relevant-questions-container .related-question-div .MuiAccordionDetails-root { padding: 12px !important; border-inline-start: 3px solid var(--secondaryBorderColor); }
.common-markdown-renderer-container .relevant-questions-container .related-question-div .MuiAccordionDetails-root :is(p,li,strong) { font-size: var(--lesson-body-size, 1.125rem) !important; line-height: 1.75 !important; overflow: visible; letter-spacing: normal; }

/* LessonFigure.css */
.lesson-figure-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; min-width: 0; }
.lesson-figure { margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 10px; border: 1px solid var(--primaryBorderColor); border-radius: 8px; background: var(--commonContainerBackground); }
.lesson-figure-preview { position: relative; min-width: 0; }
.lesson-figure img { display: block; width: 100%; height: clamp(10rem, 28vh, 18rem); object-fit: contain; }
.lesson-figure figcaption { color: var(--commonBlackTextColor); font-size: var(--lesson-body-size, 1.125rem); line-height: 1.5; overflow-wrap: anywhere; }
.lesson-figure-expand { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 44px; height: 44px; padding: 8px; border: 1px solid var(--primaryBorderColor); border-radius: 6px; color: var(--primaryTextColor); background: var(--commonContainerBackground); cursor: pointer; }
.lesson-figure-expand:hover { border-color: var(--secondaryBorderColor); }
.lesson-figure-expand:focus-visible { outline: 2px solid var(--secondaryBorderColor); outline-offset: 2px; }
[data-theme="dark"] .lesson-figure-expand { color: var(--secondaryBorderColor); }
@media (max-width: 700px) { .lesson-figure-gallery { grid-template-columns: 1fr; } }`;

const lessonSupplementalStyles = "/* Library index: quiet reference numbering and a slim green spine. */\n.common-markdown-renderer-container .lesson-reference-section {\n  --reference-divider: color-mix(in srgb, var(--primaryBorderColor) 75%, transparent);\n}\n.common-markdown-renderer-container .lesson-reference-section > summary {\n  background: var(--commonContainerBackground);\n}\n.common-markdown-renderer-container .lesson-reference-section[open] > summary {\n  border-radius: 9px 9px 0 0;\n  border-bottom: 1px solid var(--reference-divider);\n  margin-bottom: 4px;\n}\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) {\n  display: block;\n  min-width: 0;\n  padding: 0;\n  margin: 0;\n}\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > ul { list-style: none; counter-reset: reference-index; }\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > ol { list-style: none; }\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li {\n  position: relative;\n  min-width: 0;\n  margin: 0 !important;\n  padding: 18px 4px !important;\n  padding-inline-start: 58px !important;\n  border: 0;\n  border-radius: 0;\n  background: transparent;\n  line-height: 1.65;\n  overflow-wrap: anywhere;\n}\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li + li {\n  border-top: 1px solid var(--reference-divider);\n}\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > ul > li { counter-increment: reference-index; }\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li::before {\n  content: counter(list-item, decimal-leading-zero);\n  position: absolute;\n  inset-block-start: 20px;\n  inset-inline-start: 0;\n  width: 30px;\n  color: color-mix(in srgb, var(--commonBlackTextColor) 65%, var(--commonContainerBackground));\n  font-size: 0.875rem;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n  line-height: 1.65;\n}\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > ul > li::before { content: counter(reference-index, decimal-leading-zero); }\n.common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li::after {\n  content: \"\";\n  position: absolute;\n  inset-block: 20px;\n  inset-inline-start: 39px;\n  width: 2px;\n  border-radius: 2px;\n  background: color-mix(in srgb, var(--lesson-heading-color) 45%, var(--commonContainerBackground));\n}\n.common-markdown-renderer-container .lesson-reference-section li > p {\n  margin: 0;\n  line-height: inherit;\n}\n.common-markdown-renderer-container .lesson-reference-section li > p + p { margin-top: 6px; }\n.common-markdown-renderer-container .lesson-reference-section li strong { color: var(--commonBlackTextColor); font-weight: 600; }\n.common-markdown-renderer-container .lesson-reference-section li a { text-decoration: underline; text-underline-offset: 3px; }\n.common-markdown-renderer-container .lesson-reference-section li a:focus-visible { outline: 2px solid var(--lesson-heading-color); outline-offset: 3px; border-radius: 2px; }\n@media (max-width: 600px) {\n  .common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li {\n    padding-block: 13px !important;\n  }\n  .common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > ul > li {\n    padding-inline-start: 52px !important;\n  }\n  .common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li::before { inset-block-start: 15px; }\n  .common-markdown-renderer-container .lesson-reference-section .lesson-section-card-body > :is(ul, ol) > li::after { inset-block: 15px; inset-inline-start: 34px; }\n}\n\n/* Activity text uses the reader's size steps without inheriting article heading sizes. */\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(.matchswap-main-container, .single-mcq-container, .conversational-analysis-container) {\n  --activity-text-size: calc(1rem + var(--lesson-font-adjust, 0rem));\n  min-width: 0;\n  max-width: 100%;\n  box-sizing: border-box;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(.match-pair-toolbar p, .match-pair-tile, .single-mcq-question, .single-mcq-answer .MuiTypography-root, .single-mcq-explanation-content, .conversation-history-container p, .conversational-analysis-container input, .conversational-analysis-container textarea) {\n  font-size: var(--activity-text-size) !important;\n  line-height: 1.6 !important;\n  white-space: normal !important;\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(.match-pair-copy, .match-pair-copy > span, .single-mcq-answer .MuiTypography-root > span, .single-mcq-explanation-content :is(p, span), .conversation-history-container p :is(span, strong, a)) {\n  font-size: inherit !important;\n  line-height: inherit !important;\n  white-space: normal !important;\n  overflow-wrap: anywhere;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(.match-pair-copy small, .match-pair-progress, .match-pair-help button, .single-mcq-get-more-btn, .true-false-statement-label, .assertion-container .question-heading) {\n  font-size: calc(.875rem + var(--lesson-font-adjust, 0rem)) !important;\n  line-height: 1.5;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography .match-pair-tile {\n  height: auto;\n  box-sizing: border-box;\n  min-width: 0;\n  text-wrap: wrap !important;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography .match-pair-copy {\n  display: block;\n  flex: 1;\n  max-width: 100%;\n  text-wrap: wrap !important;\n  overflow: visible;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography :is(.single-mcq-answer .MuiFormControlLabel-root, .single-mcq-answer .MuiFormControlLabel-label) {\n  min-width: 0;\n  height: auto;\n  white-space: normal;\n}\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography .single-mcq-answer .MuiRadio-root { flex-shrink: 0; }\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography .conversational-analysis-container-answer { min-width: 0; }\n.common-markdown-renderer-container .lesson-reader[data-text-size] .lesson-typography .conversational-analysis-container-answer input { flex: 1; width: 0; min-height: 44px; }\n";
