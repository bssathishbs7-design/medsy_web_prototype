"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Cookies from "js-cookie";
import "../styles/scss/components/chat.scss";
import "../styles/scss/components/lessonNotesChatConversation.scss";
import MessageIcon from "../../public/assests/svg/messageIcon.svg";
import disableMessageIcon from "../../public/assests/svg/disableMessageIcon.svg";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import remarkGfm from "remark-gfm";

const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), {
  ssr: false,
});
const SubscriptionPopup = dynamic(() => import("./subscriptionPopup"), {
  ssr: false,
});
const DeepDiveSummarizePopUp = dynamic(
  () => import("./deepDiveSummarizePopUp"),
  { ssr: false }
);

const Typewriter = dynamic(() => import("./typeWriter"), { ssr: false });
const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });

const Chat = ({
  setchatValue,
  chatWithMedsy,
  chatValue,
  componentsPermissionData,
  isChatLoading,
  setdeepDiveSummarizeType,
  deepDiveSummarizeType,
  deepDiveSummarizeData,
  currentlayer,
  isDeepDiveHasAccess,
  isSummarizeHasAccess,
  parentRef,
  childRef,
  chatData,
}) => {
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  const [subscriptionOpen, setsubscriptionOpen] = useState(false);
  const [isdeepsummarizeOpen, setisdeepsummarizeOpen] = useState(false);
  const token = Cookies.get("token");
  const [chatinputValue, setchatinputValue] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const chatBoxRef = useRef(null);
  const userScrolledUpRef = useRef(false);

  const handleEnter = (e, value) => {
    if (e.key == "Enter" || value == "Enter") {
      if (!token) {
        setchatinputValue("");
        setOpenLoginIndicationPopup(true);
        return;
      }
      const isHavePermission = componentsPermissionData?.some(
        (val) => val?.name == "Chat"
      );
      if (!isHavePermission) {
        setsubscriptionOpen(true);
        return;
      }
      chatinputValue?.length > 0 && chatWithMedsy();
      setchatinputValue("");
    }
  };
  // const handleChange = (e) => {
  //   const value = e.target.value;

  //   setchatinputValue(value);
  //   setchatValue(value);
  // };

  const handleChange = (e) => {
    let value = e.target.value;
    if (/^\s+$/.test(value) || value === " ") {
      return;
    }
    value = value.replace(/[^a-zA-Z0-9 .,?]/g, "");
    setchatinputValue(value.trimStart());
    setchatValue(value.trimStart());
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (childRef.current && !childRef.current.contains(event.target)) {
        setIsChatOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // useEffect(() => {
  //   const observer = new ResizeObserver(() => {
  //     const el = chatBoxRef.current;
  //     if (el) {
  //       el.scrollTop = el.scrollHeight;
  //     }
  //   });

  //   console.log("height", chatBoxRef?.current?.scrollHeight, isChatLoading);
  //   if (chatBoxRef.current) {
  //     observer.observe(chatBoxRef.current);
  //   }

  //   return () => {
  //     observer.disconnect();
  //   };
  // }, [chatData, isChatLoading, chatBoxRef?.current?.scrollHeight]);

  useEffect(() => {
    const el = chatBoxRef.current;

    if (!el) return;
    let lastScrollHeight = el.scrollHeight;
    const observer = new MutationObserver(() => {
      const newScrollHeight = el.scrollHeight;
      if (newScrollHeight !== lastScrollHeight && !userScrolledUpRef.current) {
        lastScrollHeight = newScrollHeight;
        el.scrollTop = newScrollHeight;
      } else {
        lastScrollHeight = newScrollHeight;
      }
    });

    observer.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [chatData, isChatLoading]);

  const handleScroll = () => {
    const el = chatBoxRef.current;
    if (!el) return;

    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 10;
    setShowScrollButton(!atBottom);
    if (atBottom) {
      userScrolledUpRef.current = false;
    } else {
      userScrolledUpRef.current = true;
    }
  };

  const scrollToBottom = (e) => {
    e.stopPropagation();
    const el = chatBoxRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  return (
    <>
      {isdeepsummarizeOpen && (
        <DeepDiveSummarizePopUp
          open={isdeepsummarizeOpen}
          setopen={setisdeepsummarizeOpen}
          deepDiveSummarizeData={deepDiveSummarizeData}
          deepDiveSummarizeType={deepDiveSummarizeType}
          currentlayer={currentlayer}
        />
      )}
      {subscriptionOpen && (
        <SubscriptionPopup
          subscriptionOpen={subscriptionOpen}
          setsubscriptionOpen={setsubscriptionOpen}
        />
      )}
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}

      <div
        className="chat-container d-flex-col gap-16 "
        ref={childRef}
        onFocus={() => setIsChatOpen(true)}>
        {isChatOpen ? (
          <div className="chat-icon-container">
            <div
              className="chat-container-close-icon-wrapper"
              onClick={() => setIsChatOpen(false)}>
              <Image
                src={"/assests/svg/crossIcon.svg"}
                width={16}
                height={16}
                alt=""
                className="chat-container-close-icon"
              />
            </div>
          </div>
        ) : null}

        <div
          className={`chat-content-container lesson-notes-chat-conversation-container ${
            chatData.length > 0 ? "" : "chat-empty-container"
          } ${
            !isChatOpen
              ? "hide-chat-content-container"
              : "visible-chat-content-container"
          }`}
          ref={chatBoxRef}
          onScroll={handleScroll}>
          {chatData?.length ? <div className="top-fade"></div> : null}
          {chatData?.length > 0 &&
            chatData?.map((val, key) => {
              return (
                <div
                  className="lesson-notes-chat-content-container  d-flex-col gap-8"
                  key={key}>
                  {val && val.role == "assistant" ? (
                    <>
                      <div className="lesson-notes-chat-content-html lesson-notes-chat-content-container-system">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            table: ({ node, children }) => (
                              <table>{children}</table>
                            ),
                            th: ({ node, children }) => <th>{children}</th>,
                            td: ({ node, children }) => <td>{children}</td>,
                            p: ({ node, children }) => <p>{children}</p>,
                          }}>
                          {typeof val.message === "string"
                            ? val.message
                            : JSON.stringify(val.message)}
                        </ReactMarkdown>
                      </div>
                    </>
                  ) : val && Object.keys(val)[0] == "system" ? (
                    <>
                      <div className="lesson-notes-chat-content-html lesson-notes-chat-content-container-system">
                        <Typewriter
                          text={Object.values(val)[0]}
                          isChat={true}
                        />
                      </div>
                    </>
                  ) : (
                    (val.role == "user" ||
                      Object.keys(val)[0] === "message") && (
                      <>
                        <span className="lesson-notes-chat-content lesson-notes-chat-content-container-user">
                          {val && val.message}
                        </span>
                        {isChatLoading && key + 1 == chatData?.length && (
                          <Image
                            src={ChatLoader}
                            width={36}
                            height={36}
                            alt=""
                            className={`lesson-notes-chat-loader `}
                          />
                        )}
                      </>
                    )
                  )}
                </div>
              );
            })}
          {showScrollButton && (
            <div
              style={{
                position: "sticky",
                bottom: "20px",
                left: "48%",
                paddingBottom: "35px",
                borderRadius: "50%",
                cursor: "pointer",
                width: "fit-content",
              }}>
              <div
                className="scroll-to-bottom-btn"
                style={{
                  padding: "10px",
                  borderRadius: "50%",
                  border: "1px solid var(--collapseBorderColor)",
                  cursor: "pointer",
                  width: "fit-content",
                }}
                onClick={scrollToBottom}>
                <Image
                  src={"/assests/svg/chatCloseIcon.svg"}
                  width={20}
                  height={20}
                  alt=""
                />
              </div>
            </div>
          )}
          {chatData?.length ? <div className="bottom-fade"></div> : null}
        </div>

        <div
          className={`d-flex ${isChatOpen ? "ask-anything-chat-open" : ""}`}
          style={{ width: "100%" }}>
          <input
            type="text"
            placeholder="Ask anything"
            onChange={(e) => handleChange(e)}
            onKeyDown={(e) => handleEnter(e)}
            value={chatinputValue}
            disabled={isChatLoading}
          />
          <Image
            src={MessageIcon}
            alt="alt"
            width={20}
            height={20}
            className="cursor-ptr"
            onClick={(e) => handleEnter(e, "Enter")}
          />
        </div>

        <div className="floating-btns-container d-flex gap-8 ">
          {isSummarizeHasAccess && (
            <div
              className="floating-summarize-btn cursor-ptr"
              onClick={() => {
                setdeepDiveSummarizeType("summarize");
                setisdeepsummarizeOpen(true);
              }}>
              <button className="cursor-ptr">Summarize</button>
            </div>
          )}
          {isDeepDiveHasAccess && (
            <div
              className="floating-deep-dive-btn cursor-ptr"
              onClick={() => {
                setdeepDiveSummarizeType("deep_dive");
                setisdeepsummarizeOpen(true);
              }}>
              <button className="cursor-ptr">Deep Dive</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Chat;
