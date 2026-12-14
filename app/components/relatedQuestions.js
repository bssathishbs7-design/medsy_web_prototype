"use client";

import dynamic from "next/dynamic";
import React, { useState } from "react";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import "../styles/scss/components/relatedQuestions.scss";
import titleIcon from "../../public/assests/svg/titleIcon.svg";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";

const Accordion = dynamic(() => import("@mui/material/Accordion"), {
  ssr: false,
});
const AccordionSummary = dynamic(
  () => import("@mui/material/AccordionSummary"),
  { ssr: false }
);
const AccordionDetails = dynamic(
  () => import("@mui/material/AccordionDetails"),
  { ssr: false }
);
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeMathjax from "rehype-mathjax";

/**
 * Collapsible wrapper for related-question accordions.
 * @param {{title: React.ReactNode, children: React.ReactNode, count?: number}} props
 */
function RelatedQuestionsSection({ title, children, count }) {
  return (
    <details className="related-questions-disclosure">
      <summary className="related-questions-toggle">
        {title}
        {Number.isInteger(count) && <span className="related-questions-count">{count} {count === 1 ? "question" : "questions"}</span>}
      </summary>
      <div className="related-questions-body">{children}</div>
    </details>
  );
}

/** @param {{query: string, onChange: (query: string) => void, count: number, total: number}} props */
function RelatedQuestionSearch({ query, onChange, count, total }) {
  return (
    <div className="related-question-search">
      <div className="related-question-search-field">
        <input type="search" aria-label="Search related questions" placeholder="Search questions"
          value={query} onChange={(event) => onChange(event.target.value)} />
        {query && <button type="button" onClick={() => onChange("")}>Clear</button>}
      </div>
      <span role="status">{count === 0 ? "No matching questions." : `${count} of ${total} questions`}</span>
    </div>
  );
}

const RelatedQuestions = ({ content, currentlayer }) => {
  const data = content?.content?.questions || content?.questions;
  const [expanded, setExpanded] = useState("");
  const [query, setQuery] = useState("");
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const questions = (Array.isArray(data) ? data : []).map((val, key) => ({ val, key }));
  const matches = questions.filter(({ val }) => terms.every((term) => String(val?.question || "").toLocaleLowerCase().includes(term)));
  const [isLoading, setIsLoading] = useState(false);
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val !== "");
  const token = Cookies.get("token");
  const [relatedQuestionData, setRelatedQuestionData] = useState({});

  const unescapeLaTeX = (text) => {
    if (!text) return text;
    return text.replace(/\\\\/g, "\\");
  };

  // const getAnswer = async (questionValue, index) => {
  //   const payload = {
  //     question: questionValue,
  //   };
  //   setisLoading((prev) => !prev);
  //   if (!relatedQuestionData[index]) {
  //     try {
  //       const res = await conversationAnalysisValidationApi(
  //         pathnames[pathnames?.length - 1],
  //         "related_question",
  //         currentlayer,
  //         payload,
  //         token
  //       );
  //       const data = await res.json();
  //       setrelatedQuestionData((prev) => ({ ...prev, [index]: data }));
  //     } catch (error) {
  //       console.log(error);
  //     } finally {
  //       setisLoading((prev) => !prev);
  //     }
  //   } else {
  //     setisLoading((prev) => !prev);
  //   }
  // };

  return (
    <div className="relevant-questions-container d-flex-col gap-8">
      <RelatedQuestionsSection count={Array.isArray(data) ? data.length : 0} title={<div className="related-main-title w-100 d-flex-al gap-8">
        <Image src={titleIcon} alt="" width={24} height={24} />
        Related Questions
      </div>}>
      {questions.length > 0 && <RelatedQuestionSearch query={query} onChange={setQuery} count={matches.length} total={questions.length} />}
      {matches.map(({ val, key }) => {
          return (
            <Accordion
              className="related-question-div"
              key={key}
              expanded={expanded === key}
              onChange={(_, open) => setExpanded(open ? key : "")}
              style={{
                backgroundColor: "var(--commonContainerBackground)",
              }}>
              <AccordionSummary
                expandIcon={
                  <ExpandMoreIcon
                    sx={{ color: "var(--commonBlackTextColor)" }}
                  />
                }>
                <span className="related-question-number" aria-hidden="true">{String(key + 1).padStart(2, "0")}</span>
                <p className="related-question-text">{val?.question}</p>
              </AccordionSummary>
              <div className="divider-line-related"></div>
              <AccordionDetails>
                <span className="related-question-answer-label">Answer</span>
                {isLoading && !relatedQuestionData[`${key}`] ? (
                  <Image
                    src={ChatLoader}
                    alt="Loading..."
                    width={24}
                    height={24}
                  />
                ) : (
                  <div className="related-question-answer">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath, remarkGfm]}
                      rehypePlugins={[rehypeMathjax]}>
                      {unescapeLaTeX(val?.answer)}
                    </ReactMarkdown>
                  </div>
                )}
              </AccordionDetails>
            </Accordion>
          );
        })}
      </RelatedQuestionsSection>
    </div>
  );
};

export default RelatedQuestions;
