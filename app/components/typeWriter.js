// import React, { useEffect, useState } from "react";
// import dynamic from "next/dynamic";

// const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });
// import remarkGfm from "remark-gfm";

// const Typewriter = ({ text, isChat }) => {
//   const [displayText, setDisplayText] = useState("");
//   const [index, setIndex] = useState(0);
//   const speed = isChat ? 0 : 30;

//   useEffect(() => {
//     if (text?.length) {
//       if (index < text.length) {
//         const timeout = setTimeout(() => {
//           setDisplayText((prev) => prev + text[index]);
//           setIndex(index + 1);
//         }, speed);
//         return () => clearTimeout(timeout);
//       }
//     }
//   }, [index, text, speed]);

//   return (
//     <div style={{ overflowX: "auto" }}>
//       <ReactMarkdown
//         remarkPlugins={[remarkGfm]}
//         components={{
//           table: ({ node, children }) => <table>{children}</table>,
//           th: ({ node, children }) => <th>{children}</th>,
//           td: ({ node, children }) => <td>{children}</td>,
//           p: ({ node, children }) => (
//             <p style={!isChat ? { margin: 0 } : undefined}>{children}</p>
//           ),
//         }}
//       >
//         {displayText}
//       </ReactMarkdown>
//     </div>
//   );
// };

// export default Typewriter;

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import remarkGfm from "remark-gfm";

const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });

/**
 * @param {{text?: string, isChat?: boolean, enableTypewriter?: boolean, durationMs?: number}} props
 * durationMs optionally reveals the complete text over a fixed duration.
 */
const Typewriter = ({ text = "", isChat = false, enableTypewriter = true, durationMs }) => {
  const [displayText, setDisplayText] = useState(enableTypewriter ? "" : text);
  const [index, setIndex] = useState(0);
  const speed = isChat ? 0 : 30;
  const hasFixedDuration = Number.isFinite(durationMs) && durationMs > 0;
  useEffect(() => {
    if (!enableTypewriter) {
      setDisplayText(text);
      return;
    }

    if (hasFixedDuration) return;

    if (text?.length && index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + text[index]);
        setIndex(index + 1);
      }, speed);
      return () => clearTimeout(timeout);
    }
  }, [index, text, speed, enableTypewriter, hasFixedDuration]);

  useEffect(() => {
    if (enableTypewriter) {
      setDisplayText("");
      setIndex(0);
    } else {
      setDisplayText(text);
    }
  }, [text, enableTypewriter, durationMs]);

  useEffect(() => {
    if (!enableTypewriter || !hasFixedDuration || !text?.length) return;
    const startedAt = performance.now();
    const interval = setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / durationMs);
      setDisplayText(text.slice(0, Math.ceil(text.length * progress)));
    }, 30);
    const finish = setTimeout(() => {
      clearInterval(interval);
      setDisplayText(text);
    }, durationMs);
    return () => {
      clearInterval(interval);
      clearTimeout(finish);
    };
  }, [text, enableTypewriter, durationMs, hasFixedDuration]);

  const markdownText = displayText.replace(/\n/g, "  \n");

  return (
    <div style={{ overflowX: "auto" }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ node, children }) => <table>{children}</table>,
          th: ({ node, children }) => <th>{children}</th>,
          td: ({ node, children }) => <td>{children}</td>,
          p: ({ node, children }) => (
            <p style={!isChat ? { margin: 0 } : undefined}>{children}</p>
          ),
        }}>
        {markdownText}
      </ReactMarkdown>
    </div>
  );
};

export default Typewriter;
