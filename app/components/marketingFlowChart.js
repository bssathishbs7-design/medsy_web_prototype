"use client";
import { useRef, useState, useEffect, useCallback } from "react";

const MarketingFlowChart = ({ concepts }) => {
  const containerRef = useRef(null);
  const refs = useRef({});
  const [hovered, setHovered] = useState(null);
  const [lines, setLines] = useState([]);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 420 });

  const calculateLines = useCallback(() => {
    if (!containerRef.current || typeof window === "undefined") return [];

    const isMobile = window.innerWidth <= 768;
    const containerRect = containerRef.current.getBoundingClientRect();

    let currentConnections = [];

    if (isMobile) {
      const pairs = [
        ["f1", "f2"],
        ["f2", "f3"],
        ["f3", "f4"],
        ["f4", "f5"],
        ["f5", "f6"],
        ["f6", "f7"],
        ["f7", "f8"],
      ];
      currentConnections = pairs.flatMap(([from, to]) => [
        { from, to, type: "mobile-double-1" },
        { from, to, type: "mobile-double-2" },
      ]);
    } else {
      // Desktop connections
      currentConnections = [
        // Top row to middle row
        { from: "f1", to: "f4", type: "down-right" },
        { from: "f1", to: "f4", type: "right-down" },
        { from: "f2", to: "f4" },
        { from: "f2", to: "f5" },
        { from: "f3", to: "f5", type: "down-left" },
        { from: "f3", to: "f5", type: "left-down" },

        // Middle row to bottom row
        { from: "f4", to: "f6", type: "down-left" },
        { from: "f4", to: "f6", type: "left-down" },
        { from: "f4", to: "f7" },
        { from: "f5", to: "f7" },
        { from: "f5", to: "f8", type: "down-right" },
        { from: "f5", to: "f8", type: "right-down" },

        // Parallel connections
        { from: "f4", to: "f5", type: "parallel-top" },
        { from: "f4", to: "f5", type: "parallel-bottom" },
      ];
    }

    const newLines = currentConnections
      .map((conn) => {
        const fromEl = refs.current[conn.from];
        const toEl = refs.current[conn.to];

        if (!fromEl || !toEl) return null;

        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        const fromX = fromRect.left - containerRect.left + fromRect.width / 2;
        const fromY = fromRect.top - containerRect.top + fromRect.height / 2;
        const toX = toRect.left - containerRect.left + toRect.width / 2;
        const toY = toRect.top - containerRect.top + toRect.height / 2;

        let d;

        if (isMobile) {
          const isLeftToRight = fromX < toX;
          const offset = 8;

          if (conn.type === "mobile-double-1") {
            if (isLeftToRight) {
              const startX = fromRect.right - containerRect.left;
              const startY = fromY - offset;
              const endX = toX + offset;
              const endY = toRect.top - containerRect.top;
              d = `M ${startX} ${startY} H ${endX} V ${endY}`;
            } else {
              const startX = fromRect.left - containerRect.left;
              const startY = fromY - offset;
              const endX = toX - offset;
              const endY = toRect.top - containerRect.top;
              d = `M ${startX} ${startY} H ${endX} V ${endY}`;
            }
          } else if (conn.type === "mobile-double-2") {
            if (isLeftToRight) {
              const startX = fromRect.right - containerRect.left;
              const startY = fromY + offset;
              const endX = toX - offset;
              const endY = toRect.top - containerRect.top;
              d = `M ${startX} ${startY} H ${endX} V ${endY}`;
            } else {
              const startX = fromRect.left - containerRect.left;
              const startY = fromY + offset;
              const endX = toX + offset;
              const endY = toRect.top - containerRect.top;
              d = `M ${startX} ${startY} H ${endX} V ${endY}`;
            }
          }
        } else {
          const cornerOffset = 15;
          const horizontalOffset = 20;

          if (conn.type === "parallel-top") {
            const parallelY = fromY - 8;
            d = `M ${fromX} ${parallelY} H ${toX}`;
          } else if (conn.type === "parallel-bottom") {
            const parallelY = fromY + 8;
            d = `M ${fromX} ${parallelY} H ${toX}`;
          } else if (
            conn.from === "f1" &&
            conn.to === "f4" &&
            conn.type === "down-right"
          ) {
            const f1BottomY = fromRect.bottom - containerRect.top;
            const f4LeftX = toRect.left - containerRect.left;
            d = `M ${fromX} ${f1BottomY} V ${toY} H ${f4LeftX}`;
          } else if (
            conn.from === "f1" &&
            conn.to === "f4" &&
            conn.type === "right-down"
          ) {
            const f1RightX = fromRect.right - containerRect.left;
            const f4TopY = toRect.top - containerRect.top;
            d = `M ${f1RightX} ${fromY} H ${
              toX - horizontalOffset
            } V ${f4TopY}`;
          } else if (
            conn.from === "f3" &&
            conn.to === "f5" &&
            conn.type === "down-left"
          ) {
            const f3BottomY = fromRect.bottom - containerRect.top;
            const f5RightX = toRect.right - containerRect.left;
            d = `M ${fromX} ${f3BottomY} V ${toY} H ${f5RightX}`;
          } else if (
            conn.from === "f3" &&
            conn.to === "f5" &&
            conn.type === "left-down"
          ) {
            const f3LeftX = fromRect.left - containerRect.left;
            const f5TopY = toRect.top - containerRect.top;
            d = `M ${f3LeftX} ${fromY} H ${toX + horizontalOffset} V ${f5TopY}`;
          } else if (
            conn.from === "f4" &&
            conn.to === "f6" &&
            conn.type === "down-left"
          ) {
            d = `M ${fromX} ${fromY} V ${
              fromY + cornerOffset
            } H ${toX} V ${toY}`;
          } else if (
            conn.from === "f4" &&
            conn.to === "f6" &&
            conn.type === "left-down"
          ) {
            d = `M ${fromX} ${fromY} H ${
              fromX - horizontalOffset
            } V ${toY} H ${toX}`;
          } else if (
            conn.from === "f5" &&
            conn.to === "f8" &&
            conn.type === "down-right"
          ) {
            d = `M ${fromX} ${fromY} V ${
              fromY + cornerOffset
            } H ${toX} V ${toY}`;
          } else if (
            conn.from === "f5" &&
            conn.to === "f8" &&
            conn.type === "right-down"
          ) {
            d = `M ${fromX} ${fromY} H ${
              fromX + horizontalOffset
            } V ${toY} H ${toX}`;
          } else if (conn.from === "f2" && conn.to === "f4") {
            const f2LeftX = fromRect.left - containerRect.left;
            const f4TopY = toRect.top - containerRect.top;
            d = `M ${f2LeftX} ${fromY} H ${toX + horizontalOffset} V ${f4TopY}`;
          } else if (conn.from === "f2" && conn.to === "f5") {
            const f2RightX = fromRect.right - containerRect.left;
            const f5TopY = toRect.top - containerRect.top;
            d = `M ${f2RightX} ${fromY} H ${
              toX - horizontalOffset
            } V ${f5TopY}`;
          } else if (conn.from === "f4" && conn.to === "f7") {
            const f7LeftX = toRect.left - containerRect.left;
            const f7CenterY = toY;
            d = `M ${fromX} ${fromY} V ${f7CenterY} H ${f7LeftX}`;
          } else if (conn.from === "f5" && conn.to === "f7") {
            const f7RightX = toRect.right - containerRect.left;
            const f7CenterY = toY;
            d = `M ${fromX} ${fromY} V ${f7CenterY} H ${f7RightX}`;
          } else {
            d = `M ${fromX} ${fromY} L ${toX} ${toY}`;
          }
        }

        return {
          id: conn.type
            ? `${conn.from}-${conn.to}-${conn.type}`
            : `${conn.from}-${conn.to}`,
          from: conn.from,
          to: conn.to,
          d,
        };
      })
      .filter(Boolean);

    return newLines;
  }, []);

  useEffect(() => {
    const updateLines = () => {
      if (containerRef.current) {
        const isMobile = window.matchMedia(
          "(max-width: 768px) and (hover: none)"
        ).matches;
        const containerHeight = containerRef.current.offsetHeight;

        let actualHeight = containerHeight;
        if (isMobile) {
          const elements = Object.values(refs.current).filter(Boolean);
          if (elements.length > 0) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const maxBottom = Math.max(
              ...elements.map((el) => {
                const rect = el.getBoundingClientRect();
                return rect.bottom - containerRect.top;
              })
            );
            actualHeight = Math.max(containerHeight, maxBottom + 50); // Add padding
          }
        }

        setDimensions({
          width: containerRef.current.offsetWidth,
          height: actualHeight,
        });
      }
      setLines(calculateLines());
    };

    const rafId = requestAnimationFrame(() => {
      updateLines();
    });

    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateLines, 100);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimeout);
      window.removeEventListener("resize", handleResize);
    };
  }, [calculateLines]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (containerRef.current) {
        const isMobile = window.matchMedia(
          "(max-width: 768px) and (hover: none)"
        ).matches;
        const containerHeight = containerRef.current.offsetHeight;

        let actualHeight = containerHeight;
        if (isMobile) {
          const elements = Object.values(refs.current).filter(Boolean);
          if (elements.length > 0) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const maxBottom = Math.max(
              ...elements.map((el) => {
                const rect = el.getBoundingClientRect();
                return rect.bottom - containerRect.top;
              })
            );
            actualHeight = Math.max(containerHeight, maxBottom + 50); // Add padding
          }
        }

        setDimensions({
          width: containerRef.current.offsetWidth,
          height: actualHeight,
        });
      }
      setLines(calculateLines());
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [concepts, calculateLines]);

  return (
    <div className="marketing-flow-chart-wrapper">
      <div ref={containerRef} className="flow-chart-wrap" aria-hidden={false}>
        <svg
          className="flow-connectors"
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="8"
                stdDeviation="18"
                floodColor="rgba(0,0,0,0.06)"
              />
            </filter>
          </defs>

          {lines.map((ln) => {
            const active =
              hovered && (hovered === ln.from || hovered === ln.to);
            return (
              <path
                key={ln.id}
                d={ln.d}
                stroke="#e2e8f0"
                strokeWidth={active ? 4 : 2.6}
                strokeDasharray={active ? "none" : "8 8"}
                fill="none"
                className={`flow-line ${active ? "active" : ""}`}
                pointerEvents="none"
              />
            );
          })}
        </svg>

        {concepts.map((f) => (
          <div
            key={f.id}
            ref={(el) => {
              refs.current[f.id] = el;
            }}
            className={`feature-box ${f.variant} ${
              hovered === f.id ? "hovered" : ""
            }`}
            style={{ left: f.left, top: f.top }}
            onMouseEnter={() => setHovered(f.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className="feature-text"
              dangerouslySetInnerHTML={{
                __html: f.text.replace(/\n/g, "<br/>"),
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketingFlowChart;
