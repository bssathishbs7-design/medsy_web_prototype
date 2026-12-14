"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import "../styles/scss/components/lessonNotesChatConversation.scss";
const Typewriter = dynamic(() => import("./typeWriter"), { ssr: false });
const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });

const ChatConversation = ({ chatData, isChatLoading }) => {
  return (
    <div className="lesson-notes-chat-conversation-container ">
      {chatData?.length > 0 &&
        chatData?.map((val, key) => (
          <div
            className="lesson-notes-chat-content-container  d-flex-col gap-8"
            key={key}
          >
            {val && Object.keys(val)[0] == "assistant" ? (
              <>
                <div className="lesson-notes-chat-content-html lesson-notes-chat-content-container-system">
                  <ReactMarkdown>{Object.values(val)[0]}</ReactMarkdown>
                </div>
              </>
            ) : val && Object.keys(val)[0] == "system" ? (
              <>
                <div className="lesson-notes-chat-content-html lesson-notes-chat-content-container-system">
                  <Typewriter text={Object.values(val)[0]} isChat={true} />
                </div>
              </>
            ) : (
              (Object.keys(val)[0] == "user" ||
                Object.keys(val)[0] == "message") && (
                <>
                  <span className="lesson-notes-chat-content lesson-notes-chat-content-container-user">
                    {val && Object.values(val)[0]}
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
        ))}
    </div>
  );
};

export default ChatConversation;
