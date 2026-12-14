import Image from "next/image";
import Markdown from "react-markdown";
import "../styles/scss/components/conversationalChat.scss";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import HintIcon from "../../public/assests/svg/hintIcon.svg";

const ConversationalChat = ({
  answeredValues,
  isLoading,
  IsNeedHelpAskedBefore,
  handleNeedHelp,
  conversationalData,
  crtAnswer,
  isFillups,
  userValue,
}) => {
  return (
    <div className="conversation-history-container d-flex-col gap-8">
      {answeredValues?.length > 0 &&
        answeredValues?.map((val, key) => {
          return (
            <div key={key} className="d-flex-col gap-8">
              <div
                className={
                  val && Object.keys(val)[0] != "user"
                    ? "odd-chat-text d-flex-col gap-8"
                    : "even-chat-text d-flex-col gap-8"
                }>
                {val && Object.keys(val)[0] == "hint" && (
                  <Image src={HintIcon} alt="alt" width={16} height={16} />
                )}

                {val &&
                  Object.keys(val)[0] == "systemans" &&
                  (Object.values(answeredValues[key])[0] &&
                  Object.values(answeredValues[key])[0]
                    .toString()
                    .toLowerCase()
                    .replaceAll(" ", "") !=
                    Object.values(answeredValues[key - 1])[0]
                      .toString()
                      .toLowerCase()
                      .replaceAll(" ", "") ? (
                    <p className="">
                      The given answer is incorrect. The correct answer is
                      &nbsp;
                      <strong>{Object.values(val)[0]}</strong>
                    </p>
                  ) : (
                    <p className="">
                      The given answer &nbsp;
                      <strong>{Object.values(val)[0]}</strong>
                      <span>&nbsp; is correct</span>.
                    </p>
                  ))}
                {val && val.correct_prevention && val.explanation ? (
                  <div>
                    <p>
                      <strong>Prediction:</strong> {val.correct_prediction}
                    </p>
                    <p>
                      <strong>Prevention:</strong> {val.correct_prevention}
                    </p>
                    <p>
                      <strong>Explanation:</strong> {val.explanation}
                    </p>
                  </div>
                ) : (
                  val &&
                  Object.values(val)[0] &&
                  Object.keys(val)[0] != "systemans" && (
                    <Markdown>{String(Object.values(val)[0])}</Markdown>
                  )
                )}
              </div>
            </div>
          );
        })}

      {isLoading && (
        <Image
          src={ChatLoader}
          width={36}
          height={36}
          alt=""
          className={"chat-loader"}
        />
      )}
    </div>
  );
};

export default ConversationalChat;
