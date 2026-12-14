import { useEffect, useRef, useState } from "react";
import { LogbookPage } from "./LogbookComponents";
import LogbookSkeleton from "./LogbookSkeleton";
import { isLogbookOutage, loadLogbookDirectory } from "./logbookApi";
import { applyLogbookDirectory, showSampleLogbook } from "./logbookServices";
const HOME_ROUTE = { name: "home" };
const routeKey = (route) => `${route.name || "home"}:${route.id || ""}`;

/**
 * In-memory replacement for Sathish's URL-based useLogbookNavigation: same
 * [route, navigate, history] contract, but no pushState, because this app
 * shows modules inside one Next.js route.
 */
function useLogbookHistory() {
  const [state, setState] = useState({ stack: [HOME_ROUTE], index: 0 });
  const filterCache = useRef(new Map());
  const route = state.stack[state.index];

  const navigate = (next, replace = false) => {
    filterCache.current.set(routeKey(route), route);
    const target = {
      name: "home",
      ...filterCache.current.get(routeKey(next)),
      ...next,
    };
    setState(({ stack, index }) =>
      replace
        ? {
            stack: stack.map((item, position) =>
              position === index ? target : item,
            ),
            index,
          }
        : { stack: [...stack.slice(0, index + 1), target], index: index + 1 },
    );
    if (!replace)
      document.querySelector(".inner-main-container")?.scrollTo?.({ top: 0 });
  };

  const history = {
    canBack: state.index > 0,
    canForward: state.index < state.stack.length - 1,
    back: () =>
      setState((current) => ({
        ...current,
        index: Math.max(0, current.index - 1),
      })),
    forward: () =>
      setState((current) => ({
        ...current,
        index: Math.min(current.stack.length - 1, current.index + 1),
      })),
  };

  return [route, navigate, history];
}

const readTheme = () =>
  typeof document !== "undefined" &&
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";

/** Load the logged-in student and their real subjects and reviewers; sample data if the API is down. */
function useLogbookDirectory() {
  const [state, setState] = useState({ loading: true, error: "", identity: null, sample: false });
  const showSample = () =>
    setState({ loading: false, error: "", identity: showSampleLogbook(), sample: true });
  useEffect(() => {
    let cancelled = false;
    loadLogbookDirectory()
      .then((directory) => {
        if (cancelled) return;
        applyLogbookDirectory(directory);
        setState({ loading: false, error: "", identity: directory.identity, sample: false });
      })
      .catch((error) => {
        if (cancelled) return;
        if (isLogbookOutage(error)) showSample();
        else setState({ loading: false, error: error.message, identity: null, sample: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return { ...state, showSample };
}

/** Student "My Logbook" ported from Sathish, running as the logged-in student. */
export default function MyLogbook({ onOpenSkill, skillActivities }) {
  const directory = useLogbookDirectory();
  if (directory.loading) return <LogbookSkeleton />;
  if (directory.error)
    return (
      <p role="alert" className="lb-directory-status">
        Your logbook could not be loaded: {directory.error}
      </p>
    );
  return (
    <MyLogbookPage
      identity={directory.identity}
      sample={directory.sample}
      onUnavailable={directory.showSample}
      onOpenSkill={onOpenSkill}
      skillActivities={skillActivities}
    />
  );
}

function MyLogbookPage({ identity, sample, onUnavailable, onOpenSkill, skillActivities }) {
  const [route, navigate, history] = useLogbookHistory();
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <LogbookPage
      key={`${identity.id}:${sample}`}
      sample={sample}
      onUnavailable={onUnavailable}
      route={route}
      onNavigate={navigate}
      onBack={history.back}
      onForward={history.forward}
      canBack={history.canBack}
      canForward={history.canForward}
      theme={theme}
      identity={identity}
      onOpenSkill={(entry) =>
        // Hand back the real Skill Assessment activity so the exam opens directly.
        onOpenSkill?.(
          (skillActivities || []).find(
            (activity) => String(activity.activityId) === String(entry?.sourceActivityId),
          ),
        )
      }
    />
  );
}
