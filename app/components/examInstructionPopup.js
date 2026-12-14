import React, { useState } from "react";
import "../styles/scss/components/examInstructionPopup.scss";
import Image from "next/image";
import powerIcon from "../../public/assests/svg/batteryIcon.svg";
import bellIcon from "../../public/assests/svg/bellIcon.svg";
import checkMark from "../../public/assests/svg/checkMarkIcon.svg";
import noEntryIcon from "../../public/assests/svg/noEntryIcon.svg";
import signalIcon from "../../public/assests/svg/signalIcon.svg";
import handRaiseIcon from "../../public/assests/svg/handleRaiseIcon.svg";
import infoIcon from "../../public/assests/svg/infoIcon.svg";

const ExamInstructionsModal = ({
  open,
  onClose,
  instructions,
  description,
  assessmentDetails,
}) => {
  const [agreed, setAgreed] = useState(false);

  const testType = (assessmentDetails?.test_type || "").toLowerCase();
  const mcqDuration = Number(assessmentDetails?.mcq_duration);
  const mcqMarks = Number(assessmentDetails?.mcq_marks);
  const hasMcqPhaseSummary =
    (Number.isFinite(mcqDuration) && mcqDuration > 0) ||
    (Number.isFinite(mcqMarks) && mcqMarks > 0);
  const showMcqCard =
    testType === "mcq" ||
    (testType === "hybrid" &&
      hasMcqPhaseSummary &&
      (Boolean(assessmentDetails?.mcq_publish_type_online) ||
        Boolean(assessmentDetails?.mcq_online_paper)));
  const showDescriptiveCard =
    testType === "descriptive" || testType === "hybrid";

  const mcqIsOnline = Boolean(assessmentDetails?.mcq_publish_type_online);
  const mcqIsEQuestionPaper = Boolean(assessmentDetails?.mcq_online_paper);
  const descriptiveIsOnline = Boolean(
    assessmentDetails?.descriptive_publish_type_online
  );
  const descriptiveIsEQuestionPaper = Boolean(
    assessmentDetails?.descriptive_online_paper
  );

  const getModeLabel = (isOnline, isEQuestionPaper) => {
    if (isOnline) return "ONLINE";
    if (isEQuestionPaper) return "OFFLINE (E-QUESTION PAPER)";
    return "OFFLINE";
  };

  const formatMinutesToDisplay = (mins) => {
    if (mins === null || mins === undefined) return "";
    const totalMinutes = Number(mins);
    if (Number.isNaN(totalMinutes)) return "";
    if (totalMinutes < 60) return `${totalMinutes} Minutes`;
    if (totalMinutes % 60 === 0) {
      const hours = totalMinutes / 60;
      return `${hours} Hours`;
    }
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hourLabel = hours === 1 ? "Hour" : "Hours";
    return `${totalMinutes} Minutes (${hours} ${hourLabel} ${minutes} Minutes)`;
  };

  const handleStartExam = () => {
    onClose();
  };

  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-container-wrapper">
          <div className="modal-header">
            <h2>Guidelines to Online Examination for Students</h2>
          </div>

          {(showMcqCard || showDescriptiveCard) && (
            <div className="exam-phase-cards">
              {showMcqCard && (
                <div className="exam-phase-card">
                  <div className="exam-phase-card-title">
                    MCQ SECTION ({getModeLabel(mcqIsOnline, mcqIsEQuestionPaper)})
                  </div>
                  {(mcqIsOnline || mcqIsEQuestionPaper) && (
                    <ul className="exam-phase-card-points">
                      <li>
                        <span className="point-dot" />
                        <span>
                          {assessmentDetails?.mcq_marks || 0} Marks Total
                        </span>
                      </li>
                      <li>
                        <span className="point-dot" />
                        <span>
                          Duration:{" "}
                          {formatMinutesToDisplay(
                            assessmentDetails?.mcq_duration
                          )}
                        </span>
                      </li>
                    </ul>
                  )}
                </div>
              )}

              {showDescriptiveCard && (
                <div className="exam-phase-card">
                  <div className="exam-phase-card-title">
                    DESCRIPTIVE SECTION ({
                      getModeLabel(descriptiveIsOnline, descriptiveIsEQuestionPaper)
                    })
                  </div>
                  {(descriptiveIsOnline || descriptiveIsEQuestionPaper) && (
                    <ul className="exam-phase-card-points">
                      <li>
                        <span className="point-dot" />
                        <span>Question Paper Displayed On-Screen</span>
                      </li>
                      <li>
                        <span className="point-dot" />
                        <span>
                          Duration:{" "}
                          {formatMinutesToDisplay(
                            assessmentDetails?.descriptive_duration
                          )}
                        </span>
                      </li>
                      <li>
                        <span className="point-dot" />
                        <span>
                          Total Marks: {assessmentDetails?.descriptive_marks || 0}{" "}
                          Marks
                        </span>
                      </li>
                      <li>
                        <span className="point-dot" />
                        <span>Submit Responses Upon Completion</span>
                      </li>
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="instruction-body">
            <div className="hard-code-instructions">
              <div className="instruction-header-text">
                🖥️ Online Testing Environment Rules
              </div>
              <ul>
                <li>
                  To ensure a fair testing environment, the system tracks your
                  browser activity. Please remain on the exam page at all times.
                  Switching tabs or minimizing the window will result in the
                  following automated penalties:
                </li>
                <li>⚠️ First Instance: You will receive a warning message.</li>
                <li>
                  ⏳ Second Instance: A 10-second penalty will be applied.
                </li>
                <li>
                  🔒 Third Instance: The system will lock your exam for 30
                  seconds. Please note that the main timer will not pause during
                  this time.
                </li>
                <li>
                  ❌ Fourth Instance: The system will immediately auto-submit
                  your exam and terminate your session.
                </li>
              </ul>
            </div>

            <div className="modal-content">
              {/* <div className="content-section">
            <p className="instruction-text">
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industry's standard dummy text
              ever since the 1500s, when an unknown printer took a galley of
              type and scrambled it to make a type specimen book. It has
              survived not only five centuries, but also the leap into
              electronic typesetting, remaining essentially unchanged.
            </p>
          </div>

          <div className="content-section">
            <h3 className="section-title">Important Instructions</h3>
            <ul className="instructions-list">
              <li>
                Login to the portal 10 min before the online examination start
                time.
              </li>
              <li>
                Close all browsers/tabs before starting the online examination.
              </li>
              <li>
                Once the exam starts, do not switch to any other window/tab. On
                doing so, your attempt may be considered as malpractice and your
                exam may get terminated.
              </li>
              <li>
                Do Not Pickup/Receive the Call during the exam if you are giving
                the exam on mobile. This also will be treated as changing the
                window.
              </li>
              <li>
                To avoid unwanted pop-ups, use of Ad Blocker is recommended.
              </li>
              <li>
                Clear browser cache memory on mobile and laptops. Clear browsing
                history and also delete temp files.
              </li>
            </ul>
          </div>

          <div className="content-section">
            <h3 className="section-title">Notes:</h3>
            <ul className="instructions-list">
              <li>
                It is recommended to use web browser such as Mozilla and Chrome
                browsers etc. on a desktop/laptop/tab/smart phone.
              </li>
              <li>
                Do not use the back button of keyboard or close button/icon to
                go back to previous page or to close the screen.
              </li>
              <li>
                Student will not allow to login after 30 min from the start of
                examination.
              </li>
            </ul>
          </div> */}
              <div
                className="description"
                dangerouslySetInnerHTML={{ __html: description }}
              />
              <div
                className="description"
                dangerouslySetInnerHTML={{ __html: instructions }}
              />
            </div>

            <div className="important-exam-guidelines">
              <div className="important-exam-guidelines-title">
                <Image width={20} height={20} alt="" src={infoIcon} /> IMPORTANT
                EXAM GUIDELINES
              </div>
              <div className="important-exam-guidelines-grid">
                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={powerIcon} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">Power:</div>
                    <div className="guideline-item-text">
                      Ensure your device is sufficiently charged before taking
                      the exam.
                    </div>
                  </div>
                </div>
                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={noEntryIcon} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">
                      Restricted Items:
                    </div>
                    <div className="guideline-item-text">
                      Use of calculators, smartwatches, or unauthorized
                      electronic devices is strictly prohibited.
                    </div>
                  </div>
                </div>
                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={signalIcon} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">Stable Internet:</div>
                    <div className="guideline-item-text">
                      Maintain a stable internet connection. If disconnected,
                      your answers are saved locally, but you must reconnect to
                      submit.
                    </div>
                  </div>
                </div>

                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={handRaiseIcon} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">
                      Technical Support:
                    </div>
                    <div className="guideline-item-text">
                      If you face any technical issues, raise your hand to alert
                      the physical invigilator immediately.
                    </div>
                  </div>
                </div>
                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={bellIcon} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">
                      No Interruptions:
                    </div>
                    <div className="guideline-item-text">
                      Disable all notifications and close background
                      applications to prevent accidental tab switches.
                    </div>
                  </div>
                </div>

                <div className="guideline-item-wrapper">
                  <Image width={20} height={20} alt="" src={checkMark} />{" "}
                  <div className="guideline-item">
                    <div className="guideline-item-title">
                      Final Submission:
                    </div>
                    <div className="guideline-item-text">
                      Do not close the browser window until you see the final
                      "Submitted Successfully" screen.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="agreement-section-wrapper">
            <div className="agreement-section">
              <div className="checkbox-container">
                <input
                  type="checkbox"
                  id="agree-checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="modal-checkbox"
                />
                <label
                  htmlFor="agree-checkbox"
                  className={`modal-checkbox-label ${
                    agreed ? "green-text" : ""
                  }`}>
                  I have read and agree to the Online Exam Instructions.
                </label>
              </div>

              <div className="modal-actions">
                <button
                  className={`modal-primary-btn ${agreed ? "active" : ""}`}
                  onClick={handleStartExam}
                  disabled={!agreed}>
                  I Agree and Start Exam
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamInstructionsModal;
