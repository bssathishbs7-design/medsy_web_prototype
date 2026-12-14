"use client";

// One case conversation for Justify, Bed Side Clinic (conversation) and Predict & Prevent.
// The server keeps the case, the hidden model answer and the whole chat; this screen only
// sends what the student types and the button actions.
import dynamic from "next/dynamic";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import Markdown from "react-markdown";
import "../styles/scss/components/conversationalAnalysis.scss";
import "../styles/scss/components/caseChat.scss";
import AnalysisSubmitIcon from "../../public/assests/svg/messageIcon.svg";
import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";
import BrainIcon from "../../public/assests/svg/brainIcon.svg";
import ToolTipAndLink from "./toolTipAndLink";
import { caseChatApi } from "../helper/apicalls/components/caseChat";
import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";

const ConversationalChat = dynamic(() => import("./conversationalChat"), {
  ssr: false,
});
const ConfirmExamSubmitPopup = dynamic(() => import("./confirmExamSubmitPopup"), {
  ssr: false,
});

const CRITICAL_THINKING = {
  label: "Critical Thinking",
  className: "critical_thinking",
  img: "criticalThinkingImg",
};

const SETTINGS = {
  justify: { category: CRITICAL_THINKING, revealLabel: "Give answer" },
  conversation: { category: CRITICAL_THINKING, revealLabel: "Give diagnosis" },
  predictandprevent: { category: CRITICAL_THINKING, revealLabel: "Give answer" },
};

// Give answer offers both ways out; without a message there is nothing to score yet.
const CONFIRM = {
  submit: {
    message: "Submit for evaluation? The case will lock and you will get your score.",
    confirmLabel: "Submit",
    cancelLabel: "Cancel",
  },
  reveal: {
    message: "Submit now to get your score before seeing the answer, or see the answer without submitting (score 0).",
    confirmLabel: "Submit & get my score",
    cancelLabel: "Proceed without submitting",
  },
  revealNoTurns: {
    message: "Show the answer? This case will lock with a score of 0.",
    confirmLabel: "Show answer",
    cancelLabel: "Cancel",
  },
};

const CLOSED_NOTE = {
  revealed: "You chose to see the answer without submitting, so this case scores 0.",
};

const CaseChat = ({
  component,
  content,
  currentlayer,
  componentsPermissionData,
  name,
  setOpenCommon,
  setOpenType,
  pageId,
  index,
  comButClicked,
  pagesData,
  getCompletionStatus,
}) => {
  const token = Cookies.get("token");
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const layerKey = pathnames?.[pathnames.length - 1];
  const question = content?.content?.question || content?.question || "";
  const settings = SETTINGS[component] || SETTINGS.justify;

  const [session, setSession] = useState(null);
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // a key of CONFIRM

  const isHavePermission = componentsPermissionData?.some((val) => val?.name == "CTC");
  const isOpen = !session || session.status === "open";

  // Login, subscription and saved-page rules, as on the other learning components.
  const allowed = () => {
    if (path?.includes("/saved")) {
      setOpenCommon(true);
      setOpenType("restriction");
      return false;
    }
    if (!token) {
      setOpenCommon(true);
      setOpenType("login");
      return false;
    }
    if (!isHavePermission) {
      setOpenCommon(true);
      setOpenType("subscription");
      return false;
    }
    return true;
  };

  const recordCompletion = async (closed) => {
    const lastStudent = [...(closed.messages || [])].reverse().find((m) => m.role === "student");
    const postData = {
      layer: currentlayer,
      key: layerKey,
      [`${currentlayer}_page`]: pageId,
      type: content?.type,
      sequence: index,
      completed: true,
      mark: closed.mark || 0,
      score: closed.mark || 0, // 0-5; the completion API scores case chats out of 5
      user_answer: {
        you: closed.evaluation?.summary || closed.answer || "",
        doctor: lastStudent?.text || "",
      },
      id: content?.id || "",
    };
    if (pagesData && comButClicked && pagesData[comButClicked]?.child_pages?.length > 0) {
      postData.child = true;
      postData.parent_page = pagesData[comButClicked]?.id;
    }
    try {
      await ctcCompletion(token, postData);
      getCompletionStatus && getCompletionStatus();
    } catch (err) {
      console.log(err);
    }
  };

  const call = async (action, data) => {
    setIsLoading(true);
    setError("");
    try {
      const { ok, status, body } = await caseChatApi(action, data, token);
      const next = body?.session || (ok ? body : null);
      if (next?.id) {
        const justClosed = session?.status === "open" && next.status !== "open";
        setSession(next);
        if (justClosed) recordCompletion(next);
      }
      if (!ok && status !== 409) setError(body?.error || "Something went wrong. Please try again.");
      return ok;
    } catch (err) {
      console.log(err);
      setError("Something went wrong. Please try again.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Resume (or open) this student's case for the item.
  useEffect(() => {
    setSession(null);
    if (!token || !question || !pageId || !currentlayer || !layerKey) return;
    call("start", {
      component,
      layer: currentlayer,
      key: layerKey,
      page: pageId,
      question,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [component, question, pageId, currentlayer, layerKey, token]);

  const send = async () => {
    const value = text.trim();
    if (!value || isLoading || !allowed() || !session) return;
    setText("");
    // show the student's message straight away; the server reply replaces the list
    setSession((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), { role: "student", text: value }],
    }));
    const ok = await call("message", { session_id: session.id, text: value });
    if (!ok) {
      setText(value);
      setSession((prev) => ({ ...prev, messages: (prev.messages || []).slice(0, -1) }));
    }
  };

  const askHint = () => allowed() && session && call("hint", { session_id: session.id });
  const newCase = () => allowed() && session && call("newCase", { session_id: session.id });
  const act = (action) => session && call(action, { session_id: session.id });
  const confirmed = () => act(confirmAction === "revealNoTurns" ? "reveal" : "submit");

  const chat = [
    { system: session?.scenario || question },
    ...(session?.messages || []).map((m) =>
      m.role === "student" ? { user: m.text } : m.role === "hint" ? { hint: m.text } : { systemres: m.text }
    ),
  ];
  const turns = session?.student_turns || 0;
  const limit = session?.message_limit || 10;
  const left = limit - turns;
  const locked = Boolean(session?.limit_reached);
  const hintsLeft = (session?.hint_limit ?? 3) - (session?.hints_used || 0);
  const maxScore = session?.max_score || 5;
  // Justify: cases per competency (page case = case 1). Other components send no limit.
  const caseLimit = session?.case_limit;
  const casesDone = Boolean(caseLimit) && session.case_number >= caseLimit;

  return (
    <div className="conversational-analysis-container d-flex-col gap-8 w-100">
      <div className="conversational-analysis-container-title w-100 d-flex-al gap-8">
        <Image src={BrainIcon} alt="" width={24} height={24} />
        {name}{" "}
        {settings.category && (
          <div className="reasoning-category-container">
            <div className={`category-wrapper ${settings.category.className}-category-wrapper`}>
              <Image
                className="category-image"
                alt="category-image"
                src={`/assests/svg/${settings.category.img}.svg`}
                width={24}
                height={24}
              />
              <div className={`question-category ${settings.category.className}`}>
                <ToolTipAndLink value={settings.category.label} />
              </div>
            </div>
          </div>
        )}
      </div>

      {caseLimit > 0 && session?.case_number > 0 && (
        <div className="case-chat-limit">
          Case {session.case_number} of {caseLimit}
        </div>
      )}

      <ConversationalChat answeredValues={chat} isLoading={isLoading} />

      {isOpen && (
        <>
          {!locked && (
          <div className="conversational-analysis-container-answer d-flex-jb d-flex-al w-100">
            <input
              type="text"
              placeholder="Ask a logical Question"
              value={text}
              onChange={(e) => (allowed() ? setText(e.target.value) : setText(""))}
              onKeyDown={(e) => e.key === "Enter" && send()}
              disabled={isLoading || !session}
            />
            {isLoading ? (
              <Image src={OnTimeLoader} alt="" width={32} height={32} />
            ) : (
              <Image
                src={AnalysisSubmitIcon}
                alt="Send"
                width={20}
                height={20}
                onClick={send}
                className="cursor-ptr"
              />
            )}
          </div>
          )}

          {session && (
            <div className={`case-chat-limit ${left <= 2 ? "case-chat-limit-warn" : ""}`}>
              Messages used: {turns} / {limit}
              {locked
                ? " · Message limit reached. Submit to get your score."
                : left <= 2 && ` · ${left} left.`}
            </div>
          )}

          <div className="d-flex-al gap-8">
            {!isLoading && session && (
              <>
                {!locked && hintsLeft > 0 && (
                  <button
                    className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
                    onClick={askHint}
                  >
                    Need help?
                  </button>
                )}
                <button
                  className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
                  onClick={() => allowed() && setConfirmAction(turns > 0 ? "reveal" : "revealNoTurns")}
                >
                  {settings.revealLabel}
                </button>
                {turns > 0 && (
                  <button
                    className="conversational-analysis-get-more-btn cursor-ptr"
                    onClick={() => allowed() && setConfirmAction("submit")}
                  >
                    Submit
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}

      {!isOpen && (
        <div className="case-chat-result d-flex-col gap-8">
          <div className="case-chat-mark">
            Score: {session.mark ?? 0} / {maxScore}
          </div>
          {session.best_score != null && (
            <div className="case-chat-best">
              Best score on this question: {session.best_score} / {maxScore}
            </div>
          )}
          {CLOSED_NOTE[session.status] && <p>{CLOSED_NOTE[session.status]}</p>}
          {session.evaluation?.summary && <Markdown>{session.evaluation.summary}</Markdown>}
          {session.evaluation?.did_well?.length > 0 && (
            <div className="case-chat-section">
              <h4 className="case-chat-heading">What you did well</h4>
              <ul>
                {session.evaluation.did_well.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          {session.evaluation?.gaps?.length > 0 && (
            <div className="case-chat-section">
              <h4 className="case-chat-heading">What was missing</h4>
              <ul>
                {session.evaluation.gaps.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          {session.answer && (
            <div className="case-chat-section">
              <h4 className="case-chat-heading">Answer</h4>
              <Markdown>{session.answer}</Markdown>
            </div>
          )}
          {session.explanation && (
            <div className="case-chat-section">
              <h4 className="case-chat-heading">Explanation</h4>
              <Markdown>{session.explanation}</Markdown>
            </div>
          )}
          {casesDone ? (
            <p className="case-chat-best">
              You have completed all {caseLimit} cases for this competency.
            </p>
          ) : (
            <button
              className="conversational-analysis-get-more-btn cursor-ptr"
              onClick={newCase}
              disabled={isLoading}
            >
              {isLoading ? "Preparing a new case..." : "Try a new case"}
            </button>
          )}
        </div>
      )}

      {error && <div className="case-chat-error">{error}</div>}

      <ConfirmExamSubmitPopup
        open={Boolean(confirmAction)}
        setOpen={() => setConfirmAction(null)}
        message={CONFIRM[confirmAction]?.message || ""}
        cancelLabel={CONFIRM[confirmAction]?.cancelLabel || ""}
        confirmLabel={CONFIRM[confirmAction]?.confirmLabel || ""}
        onConfirm={confirmed}
        onCancel={confirmAction === "reveal" ? () => act("reveal") : undefined}
      />
    </div>
  );
};

export default CaseChat;
