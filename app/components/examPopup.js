// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import "../styles/scss/components/examPopup.scss";
// import ExamInstructionsModal from "./examInstructionPopup";
// import AssessmentDetailsPopup from "./assessmentDetailsPopup";
// import TimeoverPopup from "./timeoverPopup";
// import AssessmentSubmitConfirmationPopup from "./assessmentSubmitConfirmationPopup";
// import CommonSuccessPopup from "./commonSuccessPopup";
// import Cookies from "js-cookie";
// import {
//   getAssessmentProgress,
//   getStartAssessment,
//   submitAssessmentProgress,
//   submitExamApi,
//   saveAssessmentLogs,
//   getAssessmentLogs,
//   getConfigureRules,
// } from "../helper/apicalls/components/assessment";
// import { useParams, usePathname } from "next/navigation";
// import EscapeWarningPopup from "../helper/apicalls/components/escapeWarningPopup";

// const EnterFullscreenPopup = ({
//   isOpen,
//   onStartExam,
//   hasInstructions,
//   message,
//   error,
//   onRetry,
// }) => {
//   if (!isOpen) return null;

//   return (
//     <div className="enter-fullscreen-popup-overlay">
//       <div className="enter-fullscreen-popup-container">
//         {!hasInstructions && (
//           <div className="hard-code-instructions">
//             <h2>{hasInstructions ? "Continue Exam" : "Start Exam"}</h2>

//             <div className="instruction-header-text">
//               🖥️ Online Testing Environment Rules
//             </div>
//             <ul>
//               <li>
//                 To ensure a fair testing environment, the system tracks your
//                 browser activity. Please remain on the exam page at all times.
//                 Switching tabs or minimizing the window will result in the
//                 following automated penalties:
//               </li>
//               <li>⚠️ First Instance: You will receive a warning message.</li>
//               <li>⏳ Second Instance: A 10-second penalty will be applied.</li>
//               <li>
//                 🔒 Third Instance: The system will lock your exam for 30
//                 seconds. Please note that the main timer will not pause during
//                 this time.
//               </li>
//               <li>
//                 ❌ Fourth Instance: The system will immediately auto-submit your
//                 exam and terminate your session.
//               </li>
//             </ul>
//           </div>
//         )}
//         <p className="popup-message">{message}</p>
//         {error && (
//           <p
//             className="error-message"
//             style={{ color: "#f44336", marginBottom: "15px" }}>
//             {error}
//           </p>
//         )}
//         <div className="popup-actions">
//           <button
//             className="start-exam-button"
//             onClick={onStartExam}
//             style={{
//               backgroundColor: "#4CAF50",
//               color: "white",
//               padding: "12px 30px",
//               border: "none",
//               borderRadius: "5px",
//               cursor: "pointer",
//               fontSize: "16px",
//               fontWeight: "bold",
//             }}>
//             {hasInstructions ? "Continue to Exam" : "Start Exam"}
//           </button>
//           {error && onRetry && (
//             <button
//               className="retry-button"
//               onClick={onRetry}
//               style={{
//                 backgroundColor: "#ff9800",
//                 color: "white",
//                 padding: "12px 30px",
//                 border: "none",
//                 borderRadius: "5px",
//                 cursor: "pointer",
//                 fontSize: "16px",
//                 fontWeight: "bold",
//                 marginLeft: "10px",
//               }}>
//               Retry Fullscreen
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// const ExamPopup = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const token = Cookies.get("token");
//   const path = usePathname();
//   const pathnames = path?.split("/").filter((val) => val != "");
//   const assessmentId = pathnames[2];
//   const submissionInProgressRef = useRef(false);
//   const [currentQuestion, setCurrentQuestion] = useState(0);
//   const [answers, setAnswers] = useState({});
//   const [tryLaterQuestions, setTryLaterQuestions] = useState(new Set());
//   const [viewedQuestions, setViewedQuestions] = useState(new Set());
//   const [timeRemaining, setTimeRemaining] = useState();
//   const [totalMarks, setTotalMarks] = useState();
//   const [assessmentDatas, setAssessmentDatas] = useState({
//     monthYear: "",
//     category: "",
//     test_type: "",
//     exam_name: "",
//     studentName: "",
//     studentId: "",
//     course: "",
//     year: "",
//   });
//   const [totalDuration, setTotalDuration] = useState();
//   const [questions, setQuestions] = useState([]);
//   const [isShowGuidelinesPopup, setIsShowGuideLinesPopup] = useState(false);
//   const [isShowEnterFullscreenPopup, setIsShowEnterFullscreenPopup] =
//     useState(false);
//   const [isAggereedGuideLines, setIsAggreedGuideLines] = useState(false);
//   const [isShowExamDetailsPopup, setIsShowExamDetailsPopup] = useState(false);
//   const [isShowTimeoverPopup, setIsShowTimeoverPopup] = useState(false);
//   const [isShowSubmitConfirmationPopup, setIsShowSubmitConfirmationPopup] =
//     useState(false);
//   const [isCommonSuccessPopup, setCommonSuccessPopup] = useState(false);
//   const [isShowEscapeWarningPopup, setIsShowEscapeWarningPopup] =
//     useState(false);
//   const [questionTimeSpent, setQuestionTimeSpent] = useState({});
//   const [questionStartTime, setQuestionStartTime] = useState(null);
//   const [showProctorWarning, setShowProctorWarning] = useState(false);
//   const [proctorWarningMessage, setProctorWarningMessage] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [initialProgressLoaded, setInitialProgressLoaded] = useState(false);
//   const [lastTabSwitchTime, setLastTabSwitchTime] = useState(null);
//   const [lastActiveTabTitle, setLastActiveTabTitle] = useState("");
//   const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);
//   const [tabSwitchCount, setTabSwitchCount] = useState(0);
//   const [minimizeCount, setMinimizeCount] = useState(0);
//   const [isExamLocked, setIsExamLocked] = useState(false);
//   const [lockMessage, setLockMessage] = useState("");
//   const [isFullscreenActive, setIsFullscreenActive] = useState(false);
//   const [fullscreenError, setFullscreenError] = useState("");
//   const [escapeAttemptTime, setEscapeAttemptTime] = useState(null);
//   const [violationWarningTimeout, setViolationWarningTimeout] = useState(null);
//   const [fullscreenRetryCount, setFullscreenRetryCount] = useState(0);
//   const [wasFullscreenExited, setWasFullscreenExited] = useState(false);
//   const [lockButtonEnabled, setLockButtonEnabled] = useState(false);
//   const [lockSecondsRemaining, setLockSecondsRemaining] = useState(0);
//   const [isViolationSubmitInProgress, setIsViolationSubmitInProgress] =
//     useState(false);
//   const [totalViolations, setTotalViolations] = useState(0);
//   const [nextActionIndex, setNextActionIndex] = useState(0);
//   const [pendingViolations, setPendingViolations] = useState([]);
//   const [hasInstructions, setHasInstructions] = useState(false);
//   const [instructionsData, setInstructionsData] = useState({
//     instructions: "",
//     description: "",
//   });
//   const [currentEndTime, setCurrentEndTime] = useState(null);
//   const [currentDuration, setCurrentDuration] = useState(null);

//   const hasAgreedGuidelinesRef = useRef(false);
//   const fullscreenAttemptedRef = useRef(false);
//   const examContainerRef = useRef(null);
//   const timerRef = useRef(null);
//   const lockTimerRef = useRef(null);
//   const lockCountdownRef = useRef(null);
//   const fullscreenCheckIntervalRef = useRef(null);
//   const fullscreenRetryTimeoutRef = useRef(null);
//   const fullscreenInitiatedRef = useRef(false);

//   const [configRules, setConfigRules] = useState({
//     max_minimize_allowed: 4,
//     max_tab_switch_allowed: 4,
//     minimize_penalty: [
//       { action: "warning", seconds: 0, switch_no: 1 },
//       { action: "penalty", seconds: 10, switch_no: 2 },
//       { action: "lock", seconds: 30, switch_no: 3 },
//       { action: "submit", seconds: 0, switch_no: 4 },
//     ],
//     tabs_switch_penalty: [
//       { action: "warning", seconds: 0, switch_no: 1 },
//       { action: "penalty", seconds: 10, switch_no: 2 },
//       { action: "lock", seconds: 30, switch_no: 3 },
//       { action: "submit", seconds: 0, switch_no: 4 },
//     ],
//   });

//   const onClose = () => {
//     safeExitFullscreen();
//     setIsOpen(false);
//     setIsAggreedGuideLines(false);
//     hasAgreedGuidelinesRef.current = false;
//     fullscreenInitiatedRef.current = false;
//     setWasFullscreenExited(false);
//     setTabSwitchCount(0);
//     setMinimizeCount(0);
//     setTotalViolations(0);
//     setNextActionIndex(0);
//     setPendingViolations([]);
//     setHasInstructions(false);
//     setInstructionsData({ instructions: "", description: "" });
//     setCurrentEndTime(null);
//     setCurrentDuration(null);

//     if (fullscreenCheckIntervalRef.current) {
//       clearInterval(fullscreenCheckIntervalRef.current);
//       fullscreenCheckIntervalRef.current = null;
//     }
//     if (fullscreenRetryTimeoutRef.current) {
//       clearTimeout(fullscreenRetryTimeoutRef.current);
//       fullscreenRetryTimeoutRef.current = null;
//     }

//     setIsShowEscapeWarningPopup(false);
//     setIsShowGuideLinesPopup(false);
//     setIsShowEnterFullscreenPopup(false);
//     setIsShowExamDetailsPopup(false);
//     setIsShowTimeoverPopup(false);
//     setIsShowSubmitConfirmationPopup(false);
//     setCommonSuccessPopup(false);
//   };

//   const enterFullScreen = async (isRetry = false) => {
//     if (document.fullscreenElement) {
//       setIsFullscreenActive(true);
//       setFullscreenError("");
//       setWasFullscreenExited(false);
//       return true;
//     }

//     try {
//       const elem = document.documentElement;
//       setFullscreenError("");

//       if (elem.requestFullscreen) {
//         await elem.requestFullscreen();
//       } else if (elem.webkitRequestFullscreen) {
//         await elem.webkitRequestFullscreen();
//       } else if (elem.msRequestFullscreen) {
//         await elem.msRequestFullscreen();
//       } else if (elem.mozRequestFullScreen) {
//         await elem.mozRequestFullScreen();
//       } else {
//         throw new Error("Fullscreen API not supported");
//       }

//       const checkFullscreen = () => {
//         if (document.fullscreenElement) {
//           setIsFullscreenActive(true);
//           setWasFullscreenExited(false);
//           setFullscreenRetryCount(0);
//           fullscreenInitiatedRef.current = true;
//           setFullscreenError("");

//           setTimeout(() => {
//             if (examContainerRef.current) {
//               examContainerRef.current.focus();
//             }
//           }, 100);

//           return true;
//         }
//         return false;
//       };

//       if (checkFullscreen()) {
//         return true;
//       }

//       await new Promise((resolve) => setTimeout(resolve, 200));

//       if (checkFullscreen()) {
//         return true;
//       }

//       throw new Error("Fullscreen activation verification failed");
//     } catch (error) {
//       console.log("Fullscreen request failed:", error);

//       setIsFullscreenActive(false);

//       if (error.name === "TypeError" && error.message.includes("Permissions")) {
//         setFullscreenError(
//           "Please allow fullscreen mode to continue. Click the button again."
//         );
//       } else if (!isRetry) {
//         setFullscreenError(
//           "Failed to enter fullscreen mode. Please try again."
//         );
//       }

//       return false;
//     }
//   };

//   const retryFullscreen = async () => {
//     if (fullscreenRetryCount >= 3) {
//       setFullscreenError(
//         "Unable to enter fullscreen mode after multiple attempts. Please refresh the page."
//       );
//       return;
//     }

//     setFullscreenRetryCount((prev) => prev + 1);
//     const success = await enterFullScreen(true);

//     if (!success) {
//       setFullscreenError(
//         `Fullscreen failed (attempt ${
//           fullscreenRetryCount + 1
//         }/3). Please ensure your browser allows fullscreen.`
//       );
//     }
//   };

//   const safeExitFullscreen = () => {
//     try {
//       if (document.fullscreenElement) {
//         setWasFullscreenExited(false);

//         if (document.exitFullscreen) {
//           document.exitFullscreen();
//         } else if (document.webkitExitFullscreen) {
//           document.webkitExitFullscreen();
//         } else if (document.mozCancelFullScreen) {
//           document.mozCancelFullScreen();
//         } else if (document.msExitFullscreen) {
//           document.msExitFullscreen();
//         }
//         setIsFullscreenActive(false);
//       }
//     } catch (error) {
//       console.log("Error exiting fullscreen:", error);
//     }
//   };

//   const handleContinueFromLock = async () => {
//     if (!lockButtonEnabled) return;

//     setIsExamLocked(false);
//     setLockButtonEnabled(false);

//     const success = await enterFullScreen(true);

//     if (success) {
//       setTimeout(() => {
//         if (examContainerRef.current) {
//           examContainerRef.current.focus();
//         }
//       }, 100);
//     }
//   };

//   useEffect(() => {
//     if (!isOpen || !isAggereedGuideLines || isExamLocked) return;

//     const handleFullScreenChange = () => {
//       const isFullscreen = !!document.fullscreenElement;
//       setIsFullscreenActive(isFullscreen);

//       if (
//         !isFullscreen &&
//         isOpen &&
//         !isExamLocked &&
//         !isShowEscapeWarningPopup &&
//         isAggereedGuideLines &&
//         fullscreenInitiatedRef.current &&
//         !wasFullscreenExited
//       ) {
//         setWasFullscreenExited(true);

//         const newMinimizeCount = minimizeCount + 1;
//         const newTotalViolations = totalViolations + 1;

//         setMinimizeCount(newMinimizeCount);
//         setTotalViolations(newTotalViolations);

//         saveAssessmentLogsFunc(
//           "fullscreen_exit_attempt",
//           "User exited fullscreen mode (counted as minimize)",
//           0,
//           {
//             tabSwitchCount: tabSwitchCount,
//             minimizeCount: newMinimizeCount,
//             totalViolations: newTotalViolations,
//           }
//         );

//         handleViolationAction("minimize", newTotalViolations);

//         setIsShowEscapeWarningPopup(true);
//       }
//     };

//     document.addEventListener("fullscreenchange", handleFullScreenChange);
//     document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
//     document.addEventListener("mozfullscreenchange", handleFullScreenChange);
//     document.addEventListener("MSFullscreenChange", handleFullScreenChange);

//     return () => {
//       document.removeEventListener("fullscreenchange", handleFullScreenChange);
//       document.removeEventListener(
//         "webkitfullscreenchange",
//         handleFullScreenChange
//       );
//       document.removeEventListener(
//         "mozfullscreenchange",
//         handleFullScreenChange
//       );
//       document.removeEventListener(
//         "MSFullscreenChange",
//         handleFullScreenChange
//       );
//     };
//   }, [
//     isOpen,
//     isAggereedGuideLines,
//     isExamLocked,
//     isShowEscapeWarningPopup,
//     wasFullscreenExited,
//     minimizeCount,
//     totalViolations,
//     tabSwitchCount,
//   ]);

//   useEffect(() => {
//     if (isExamLocked && isShowEscapeWarningPopup) {
//       setIsShowEscapeWarningPopup(false);
//     }
//   }, [isExamLocked]);

//   useEffect(() => {
//     if (!isOpen || !isAggereedGuideLines || isExamLocked) return;

//     const handleVisibilityChange = () => {
//       if (isExamLocked || isViolationSubmitInProgress) return;

//       if (document.hidden) {
//         setLastTabSwitchTime(Date.now());
//         setLastActiveTabTitle(document.title);

//         const newTabSwitchCount = tabSwitchCount + 1;
//         const newTotalViolations = totalViolations + 1;

//         setTabSwitchCount(newTabSwitchCount);
//         setTotalViolations(newTotalViolations);

//         saveAssessmentLogsFunc(
//           "tab_switch",
//           "User switched to another tab",
//           0,
//           {
//             tabSwitchCount: newTabSwitchCount,
//             minimizeCount: minimizeCount,
//             totalViolations: newTotalViolations,
//           }
//         );

//         handleViolationAction("tab", newTotalViolations);

//         if (
//           !isShowEscapeWarningPopup &&
//           fullscreenInitiatedRef.current &&
//           !isExamLocked
//         ) {
//           setWasFullscreenExited(true);
//           setIsShowEscapeWarningPopup(true);
//         }
//       } else {
//         if (lastTabSwitchTime) {
//           const durationSeconds = Math.floor(
//             (Date.now() - lastTabSwitchTime) / 1000
//           );
//           saveAssessmentLogsFunc(
//             "tab_return",
//             `User returned after ${durationSeconds} seconds`,
//             durationSeconds,
//             {
//               tabSwitchCount: tabSwitchCount,
//               minimizeCount: minimizeCount,
//               totalViolations: totalViolations,
//             }
//           );
//           setLastTabSwitchTime(null);
//         }
//       }
//     };

//     const handleBlur = () => {
//       if (isExamLocked || isViolationSubmitInProgress) return;

//       setLastTabSwitchTime(Date.now());
//       setLastActiveTabTitle(document.title);

//       const newMinimizeCount = minimizeCount + 1;
//       const newTotalViolations = totalViolations + 1;

//       setMinimizeCount(newMinimizeCount);
//       setTotalViolations(newTotalViolations);

//       saveAssessmentLogsFunc(
//         "window_blur",
//         "User minimized window or switched application",
//         0,
//         {
//           tabSwitchCount: tabSwitchCount,
//           minimizeCount: newMinimizeCount,
//           totalViolations: newTotalViolations,
//         }
//       );

//       handleViolationAction("minimize", newTotalViolations);

//       if (
//         !isShowEscapeWarningPopup &&
//         fullscreenInitiatedRef.current &&
//         !isExamLocked
//       ) {
//         setWasFullscreenExited(true);
//         setIsShowEscapeWarningPopup(true);
//       }
//     };

//     document.addEventListener("visibilitychange", handleVisibilityChange);
//     window.addEventListener("blur", handleBlur);

//     return () => {
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//       window.removeEventListener("blur", handleBlur);
//     };
//   }, [
//     isOpen,
//     isAggereedGuideLines,
//     isExamLocked,
//     isShowEscapeWarningPopup,
//     isViolationSubmitInProgress,
//     lastTabSwitchTime,
//     tabSwitchCount,
//     minimizeCount,
//     totalViolations,
//   ]);

//   const handleContinueExam = async () => {
//     setIsShowEscapeWarningPopup(false);
//     setWasFullscreenExited(false);
//     setFullscreenRetryCount(0);
//     const success = await enterFullScreen(false);

//     if (success) {
//       setTimeout(() => {
//         if (examContainerRef.current) {
//           examContainerRef.current.focus();
//         }
//       }, 100);
//     } else {
//       setTimeout(() => {
//         if (!document.fullscreenElement && !isExamLocked) {
//           setIsShowEscapeWarningPopup(true);
//         }
//       }, 500);
//     }
//   };

//   const getConfigurationRules = async () => {
//     try {
//       const res = await getConfigureRules(token, assessmentId);
//       if (res?.status && res?.data) {
//         setConfigRules(res.data);
//       }
//     } catch (error) {
//       console.log("Error fetching config rules:", error);
//     }
//   };

//   const showTemporaryWarning = (message) => {
//     if (violationWarningTimeout) {
//       clearTimeout(violationWarningTimeout);
//     }

//     setProctorWarningMessage(message);
//     setShowProctorWarning(true);

//     const timeout = setTimeout(() => {
//       setShowProctorWarning(false);
//     }, 5000);

//     setViolationWarningTimeout(timeout);
//   };

//   const handleViolationAction = (type, currentViolationCount) => {
//     const penaltyConfig =
//       type === "tab"
//         ? configRules.tabs_switch_penalty
//         : configRules.minimize_penalty;
//     const maxAllowed =
//       type === "tab"
//         ? configRules.max_tab_switch_allowed
//         : configRules.max_minimize_allowed;

//     const rule = penaltyConfig.find(
//       (r) => r.switch_no === currentViolationCount
//     );

//     if (!rule) {
//       if (currentViolationCount > maxAllowed && !isViolationSubmitInProgress) {
//         handleViolationSubmit(type, currentViolationCount);
//       }
//       return;
//     }

//     let message = "";

//     switch (rule.action) {
//       case "warning":
//         message = `${
//           type === "tab" ? "Tab switch" : "Window minimize"
//         } detected.`;
//         showTemporaryWarning(message);
//         break;

//       case "penalty":
//         if (rule.seconds > 0) {
//           setTimeRemaining((prev) => Math.max(0, prev - rule.seconds));
//           message = `${rule.seconds} seconds penalty applied for ${
//             type === "tab" ? "tab switch" : "minimize"
//           }.`;
//           showTemporaryWarning(message);
//         }
//         break;

//       case "lock":
//         setLockButtonEnabled(false);
//         setLockSecondsRemaining(rule.seconds);

//         setIsExamLocked(true);
//         setLockMessage(
//           `Exam locked for ${rule.seconds} seconds due to multiple violations. Timer will continue running.`
//         );

//         if (lockTimerRef.current) {
//           clearTimeout(lockTimerRef.current);
//         }
//         if (lockCountdownRef.current) {
//           clearInterval(lockCountdownRef.current);
//         }

//         let secondsLeft = rule.seconds;
//         lockCountdownRef.current = setInterval(() => {
//           secondsLeft -= 1;
//           setLockSecondsRemaining(secondsLeft);

//           if (secondsLeft <= 0) {
//             clearInterval(lockCountdownRef.current);
//             setLockButtonEnabled(true);
//           }
//         }, 1000);

//         lockTimerRef.current = setTimeout(() => {
//           clearInterval(lockCountdownRef.current);
//           setLockButtonEnabled(true);
//         }, rule.seconds * 1000);
//         break;

//       case "submit":
//         if (
//           !isSubmitting &&
//           !isAutoSubmitting &&
//           !isViolationSubmitInProgress
//         ) {
//           const message = `Maximum ${
//             type === "tab" ? "tab switches" : "window minimizes"
//           } (${currentViolationCount}) reached. Auto-submitting exam...`;
//           showTemporaryWarning(message);

//           setTimeout(() => {
//             handleViolationSubmit(type, currentViolationCount);
//           }, 2000);
//         }
//         break;

//       default:
//         break;
//     }
//   };

//   const handleViolationSubmit = async (type, currentViolationCount) => {
//     if (isViolationSubmitInProgress || isSubmitting || isAutoSubmitting) return;

//     setIsViolationSubmitInProgress(true);

//     const message = `Maximum ${
//       type === "tab" ? "tab switches" : "window minimizes"
//     } (${currentViolationCount}) reached. Auto-submitting exam...`;
//     showTemporaryWarning(message);

//     await saveAssessmentLogsFunc(
//       type === "tab" ? "tab_switch_submit" : "minimize_submit",
//       `Auto-submitting due to ${currentViolationCount} total violations`
//     );

//     setIsShowEscapeWarningPopup(false);
//     setIsShowExamDetailsPopup(false);

//     await submitExamFunc(true);

//     setIsViolationSubmitInProgress(false);
//   };

//   const handleEscKey = async (event) => {
//     if (event) {
//       event.preventDefault();
//       event.stopPropagation();
//     }

//     if (isExamLocked || isShowEscapeWarningPopup || isViolationSubmitInProgress)
//       return;

//     setEscapeAttemptTime(Date.now());

//     const newMinimizeCount = minimizeCount + 1;
//     const newTotalViolations = totalViolations + 1;

//     setMinimizeCount(newMinimizeCount);
//     setTotalViolations(newTotalViolations);

//     saveAssessmentLogsFunc("esc_pressed", "User pressed ESC key", 0, {
//       tabSwitchCount: tabSwitchCount,
//       minimizeCount: newMinimizeCount,
//       totalViolations: newTotalViolations,
//     });

//     handleViolationAction("minimize", newTotalViolations);

//     setIsShowEscapeWarningPopup(true);
//     setWasFullscreenExited(true);
//   };

//   const isInstructionsEmpty = (instructions) => {
//     if (!instructions) return true;
//     const withoutTags = instructions.replace(/<[^>]*>/g, "");
//     const withoutEntities = withoutTags.replace(/&[a-zA-Z0-9#]+;/g, "");
//     const withoutWhitespace = withoutEntities.replace(/\s+/g, "");
//     return withoutWhitespace === "";
//   };

//   const fetchAssessmentLogs = async () => {
//     if (!token || !assessmentId) return;
//     try {
//       const res = await getAssessmentLogs(token, assessmentId);

//       const instructions =
//         res?.assessment_details?.instructions ||
//         res?.data?.assessment_details?.instructions ||
//         "";
//       const description =
//         res?.assessment_details?.description ||
//         res?.data?.assessment_details?.description ||
//         "";

//       const hasNonEmptyInstructions = !isInstructionsEmpty(instructions);
//       setHasInstructions(hasNonEmptyInstructions);
//       if (hasNonEmptyInstructions) {
//         setInstructionsData({ instructions, description });
//       }

//       const logsArray = res?.data?.logs?.logs || [];
//       const hasAgreedGuidelines = logsArray.length > 0;
//       console.log(
//         "hasNonEmptyInstructions",
//         hasAgreedGuidelines,
//         hasNonEmptyInstructions
//       );

//       if (hasAgreedGuidelines) {
//         setIsShowGuideLinesPopup(false);
//         setIsShowEnterFullscreenPopup(true);
//       } else {
//         if (hasNonEmptyInstructions) {
//           setIsShowGuideLinesPopup(true);
//           setIsShowEnterFullscreenPopup(false);
//         } else {
//           setIsShowGuideLinesPopup(false);
//           setIsShowEnterFullscreenPopup(true);
//         }
//       }
//     } catch (error) {
//       console.log("Error fetching assessment logs:", error);
//       setIsShowGuideLinesPopup(false);
//       setIsShowEnterFullscreenPopup(true);
//     }
//   };

//   const handleGuidelinesAgree = async () => {
//     if (!hasAgreedGuidelinesRef.current) {
//       hasAgreedGuidelinesRef.current = true;
//       setIsShowGuideLinesPopup(false);
//       setIsAggreedGuideLines(true);
//       fullscreenInitiatedRef.current = true;

//       await saveAssessmentLogsFunc(
//         "guidelines_agreed",
//         "User agreed to exam guidelines",
//         0
//       );

//       await getConfigurationRules();
//       await getStartAssessmentApiFunc();

//       const fullscreenSuccess = await enterFullScreen();

//       if (!fullscreenSuccess) {
//         setIsShowEnterFullscreenPopup(true);
//       }
//     }
//   };

//   const handleEnterFullscreenAndStart = async () => {
//     setIsShowEnterFullscreenPopup(false);
//     setIsAggreedGuideLines(true);
//     hasAgreedGuidelinesRef.current = true;
//     fullscreenInitiatedRef.current = true;

//     await getConfigurationRules();
//     await getStartAssessmentApiFunc();

//     await saveAssessmentLogsFunc(
//       "exam_started",
//       "User started the exam from fullscreen popup",
//       0
//     );

//     const fullscreenSuccess = await enterFullScreen();

//     if (!fullscreenSuccess) {
//       setFullscreenError("Failed to enter fullscreen. Please try again.");
//       setTimeout(() => {
//         setIsShowEnterFullscreenPopup(true);
//       }, 1000);
//     }
//   };

//   const saveAssessmentLogsFunc = async (
//     eventType,
//     reason,
//     durationSeconds = 0,
//     explicitCounts = null
//   ) => {
//     if (!token || !assessmentId || isExamLocked) return;

//     try {
//       let userAction = "voluntary";
//       if (eventType === "guidelines_agreed") {
//         userAction = "agreed";
//       } else if (
//         eventType === "tab_switch" ||
//         eventType === "window_blur" ||
//         eventType === "fullscreen_exit_attempt"
//       ) {
//         userAction = "violation";
//       } else if (eventType === "esc_pressed") {
//         userAction = "attempted_exit";
//       } else if (eventType === "exam_started") {
//         userAction = "started";
//       }

//       let details = {
//         reason: reason,
//         tab_title: document.title || window.location.href,
//       };

//       if (durationSeconds > 0) {
//         details.duration_seconds = durationSeconds;
//       }

//       if (eventType === "guidelines_agreed") {
//         details.agreed_at = new Date().toISOString();
//       }

//       const currentTabSwitchCount =
//         explicitCounts?.tabSwitchCount ?? tabSwitchCount;
//       const currentMinimizeCount =
//         explicitCounts?.minimizeCount ?? minimizeCount;
//       const currentTotalViolations =
//         explicitCounts?.totalViolations ?? totalViolations;

//       if (eventType === "tab_switch") {
//         details.switched_from = lastActiveTabTitle || document.title;
//         details.switched_to = "another_tab_or_application";
//         details.switch_count = currentTabSwitchCount;
//       }

//       if (
//         eventType === "window_blur" ||
//         eventType === "fullscreen_exit_attempt"
//       ) {
//         details.minimize_count = currentMinimizeCount;
//       }

//       const browserInfo = {
//         user_agent: navigator.userAgent,
//         platform: navigator.platform,
//         language: navigator.language,
//         screen_resolution: `${window.screen.width}x${window.screen.height}`,
//         timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
//       };

//       const currentLog = {
//         event_type:
//           eventType === "window_blur"
//             ? "minimize"
//             : eventType === "fullscreen_exit_attempt"
//             ? "minimize"
//             : eventType,
//         timestamp: new Date().toISOString(),
//         details: details,
//         user_action: userAction,
//         agree: userAction === "agreed" ? true : false,
//         browser_info: browserInfo,
//       };

//       const payload = {
//         assessment_id: assessmentId,
//         log_data: currentLog,
//       };

//       await saveAssessmentLogs(token, payload);
//     } catch (error) {
//       console.log("Error saving assessment log:", error);
//     }
//   };

//   useEffect(() => {
//     if (isOpen && assessmentId) {
//       getConfigurationRules();
//       fetchAssessmentLogs();
//     }
//     if (!isOpen) {
//       hasAgreedGuidelinesRef.current = false;
//       setIsExamLocked(false);
//       setIsFullscreenActive(false);
//       fullscreenInitiatedRef.current = false;
//       setWasFullscreenExited(false);
//       setIsViolationSubmitInProgress(false);
//       setTabSwitchCount(0);
//       setMinimizeCount(0);
//       setTotalViolations(0);
//       setNextActionIndex(0);
//       setHasInstructions(false);
//       setInstructionsData({ instructions: "", description: "" });
//       setCurrentEndTime(null);
//       setCurrentDuration(null);

//       if (lockTimerRef.current) {
//         clearTimeout(lockTimerRef.current);
//       }
//       if (lockCountdownRef.current) {
//         clearInterval(lockCountdownRef.current);
//       }
//       if (violationWarningTimeout) {
//         clearTimeout(violationWarningTimeout);
//       }
//       if (fullscreenCheckIntervalRef.current) {
//         clearInterval(fullscreenCheckIntervalRef.current);
//         fullscreenCheckIntervalRef.current = null;
//       }
//       if (fullscreenRetryTimeoutRef.current) {
//         clearTimeout(fullscreenRetryTimeoutRef.current);
//         fullscreenRetryTimeoutRef.current = null;
//       }
//     }
//   }, [isOpen, assessmentId]);

//   useEffect(() => {
//     if (questions.length && !initialProgressLoaded) {
//       getAssessmentProgressFunc();
//     }
//   }, [questions.length]);

//   useEffect(() => {
//     setIsOpen(true);
//   }, []);

//   useEffect(() => {
//     window.focus();

//     let attempts = 0;
//     const focusInterval = setInterval(() => {
//       window.focus();
//       if (examContainerRef.current) {
//         examContainerRef.current.focus();
//       }
//       attempts++;
//       if (attempts > 10) clearInterval(focusInterval);
//     }, 100);

//     return () => clearInterval(focusInterval);
//   }, []);

//   const handleKeyDown = (e) => {
//     console.log("key", e.key);
//     if (
//       e.key === "F12" ||
//       (e.ctrlKey &&
//         e.shiftKey &&
//         (e.key === "I" || e.key === "J" || e.key === "C")) ||
//       (e.ctrlKey && e.key === "U") ||
//       (e.metaKey && e.altKey && e.key === "I")
//     ) {
//       e.preventDefault();
//       e.stopPropagation();
//       return false;
//     }
//     if (isExamLocked || isViolationSubmitInProgress) {
//       e.preventDefault();
//       e.stopPropagation();
//       return false;
//     }

//     if (e.key === "Escape" || e.key === "Esc" || e.keyCode === 27) {
//       e.preventDefault();
//       e.stopPropagation();
//       e.stopImmediatePropagation();
//       handleEscKey(e);
//       return false;
//     }

//     if (
//       e.key === "PrintScreen" ||
//       e.code === "PrintScreen" ||
//       e.key === "Print" ||
//       e.code === "Print" ||
//       e.keyCode === 44
//     ) {
//       e.preventDefault();
//       e.stopPropagation();
//       try {
//         navigator.clipboard.writeText("").catch(() => {});
//       } catch (err) {}
//       saveAssessmentLogsFunc(
//         "screenshot_attempt",
//         "User attempted to take a screenshot"
//       );
//       showTemporaryWarning("Screenshots are not allowed.");
//       return false;
//     }

//     const prohibitedKeys = ["F11", "F12"];
//     if (prohibitedKeys.includes(e.key)) {
//       e.preventDefault();
//       e.stopPropagation();
//       saveAssessmentLogsFunc(
//         "prohibited_key",
//         `User pressed prohibited key: ${e.key}`
//       );
//       return false;
//     }

//     if (
//       (e.ctrlKey || e.metaKey) &&
//       [
//         "p",
//         "P",
//         "s",
//         "S",
//         "c",
//         "C",
//         "v",
//         "V",
//         "x",
//         "X",
//         "a",
//         "A",
//         "f",
//         "F",
//         "h",
//         "H",
//         "j",
//         "J",
//         "u",
//         "U",
//       ].includes(e.key)
//     ) {
//       e.preventDefault();
//       e.stopPropagation();
//       saveAssessmentLogsFunc(
//         "keyboard_shortcut",
//         `User attempted to use keyboard shortcut: Ctrl+${e.key}`
//       );
//       return false;
//     }

//     if (e.altKey || e.shiftKey) {
//       e.preventDefault();
//       e.stopPropagation();
//     }
//   };

//   useEffect(() => {
//     if (
//       !isOpen ||
//       isExamLocked ||
//       !isAggereedGuideLines ||
//       isViolationSubmitInProgress
//     )
//       return;

//     if (examContainerRef.current) {
//       examContainerRef.current.focus();
//     }

//     document.addEventListener("keydown", handleKeyDown, true);
//     window.addEventListener("keydown", handleKeyDown, true);
//     document.body.addEventListener("keydown", handleKeyDown, true);

//     if (examContainerRef.current) {
//       examContainerRef.current.addEventListener("keydown", handleKeyDown, true);
//     }

//     const focusInterval = setInterval(() => {
//       if (
//         examContainerRef.current &&
//         document.hasFocus() &&
//         !isExamLocked &&
//         !isViolationSubmitInProgress
//       ) {
//         examContainerRef.current.focus();
//       }
//     }, 1000);

//     const preventDefault = (e) => {
//       if (isExamLocked || isViolationSubmitInProgress) return;
//       e.preventDefault();
//       e.stopPropagation();
//       return false;
//     };

//     document.addEventListener("contextmenu", preventDefault);
//     document.addEventListener("copy", preventDefault);
//     document.addEventListener("paste", preventDefault);
//     document.addEventListener("cut", preventDefault);
//     document.addEventListener("dragstart", preventDefault);
//     document.addEventListener("selectstart", preventDefault);

//     document.body.style.overflow = "hidden";
//     document.body.style.position = "fixed";
//     document.body.style.width = "100%";
//     document.body.style.height = "100%";
//     document.body.style.userSelect = "none";

//     return () => {
//       document.removeEventListener("keydown", handleKeyDown, true);
//       window.removeEventListener("keydown", handleKeyDown, true);
//       document.body.removeEventListener("keydown", handleKeyDown, true);
//       if (examContainerRef.current) {
//         examContainerRef.current.removeEventListener(
//           "keydown",
//           handleKeyDown,
//           true
//         );
//       }
//       clearInterval(focusInterval);

//       document.removeEventListener("contextmenu", preventDefault);
//       document.removeEventListener("copy", preventDefault);
//       document.removeEventListener("paste", preventDefault);
//       document.removeEventListener("cut", preventDefault);
//       document.removeEventListener("dragstart", preventDefault);
//       document.removeEventListener("selectstart", preventDefault);

//       safeExitFullscreen();

//       document.body.style.overflow = "";
//       document.body.style.position = "";
//       document.body.style.width = "";
//       document.body.style.height = "";
//       document.body.style.userSelect = "";
//     };
//   }, [
//     isOpen,
//     isExamLocked,
//     isAggereedGuideLines,
//     isShowEscapeWarningPopup,
//     isViolationSubmitInProgress,
//   ]);

//   const getAssessmentProgressFunc = async () => {
//     try {
//       const res = await getAssessmentProgress(token, assessmentId);
//       if (res?.status && res?.data && questions.length > 0) {
//         const progressData = res.data;
//         const questionNumberMap = {};
//         questions.forEach((q, index) => {
//           questionNumberMap[q.questionId] = index + 1;
//         });
//         const newAnswers = {};
//         const newViewedQuestions = new Set();
//         const newTryLaterQuestions = new Set();

//         progressData.forEach((section) => {
//           section.questions.forEach((questionProgress) => {
//             const questionNumber =
//               questionNumberMap[questionProgress.question_id];
//             if (questionNumber) {
//               if (
//                 questionProgress.status === "answered" ||
//                 !questionProgress.not_attempted
//               ) {
//                 if (questionProgress.user_answer) {
//                   const answerMap = { A: 0, B: 1, C: 2, D: 3 };
//                   const answerIndex = answerMap[questionProgress.user_answer];
//                   if (answerIndex !== undefined) {
//                     newAnswers[questionNumber] = answerIndex;
//                   }
//                 }
//               }
//               if (
//                 questionProgress.is_viewed ||
//                 questionProgress.status === "viewed" ||
//                 questionProgress.status === "answered" ||
//                 !questionProgress.not_attempted
//               ) {
//                 newViewedQuestions.add(questionNumber);
//               }
//               if (
//                 questionProgress.is_try_later ||
//                 questionProgress.status === "try-later"
//               ) {
//                 newTryLaterQuestions.add(questionNumber);
//               }
//             }
//           });
//         });
//         setAnswers(newAnswers);
//         setViewedQuestions(newViewedQuestions);
//         setTryLaterQuestions(newTryLaterQuestions);
//         setInitialProgressLoaded(true);
//       }
//     } catch (error) {
//       console.log(error);
//       setInitialProgressLoaded(true);
//     }
//   };

//   const getCategoryName = (data) => {
//     if (data && data.toLowerCase() === "internal") {
//       return "Internal";
//     } else if (data && data.toLowerCase() === "midterm") {
//       return "Midterm";
//     } else if (data && data.toLowerCase() === "final") {
//       return "Final";
//     } else {
//       return "Viva";
//     }
//   };

//   function formatToMonthYear(dateString) {
//     if (!dateString) return "";

//     const date = new Date(dateString);

//     return date.toLocaleString("en-US", {
//       month: "long",
//       year: "numeric",
//     });
//   }

//   const updateTimeRemainingFromEndTime = (endTime) => {
//     if (!endTime) return;

//     const now = new Date();
//     const endDate = new Date(endTime.endsWith("Z") ? endTime : endTime + "Z");
//     const newTimeRemaining = Math.max(0, Math.floor((endDate - now) / 1000));

//     setTimeRemaining(newTimeRemaining);
//   };

//   const formatDuration = (totalMinutes) => {
//     if (!totalMinutes && totalMinutes !== 0) return "";
//     const hours = Math.floor(totalMinutes / 60);
//     const minutes = totalMinutes % 60;
//     let result = "";
//     if (hours > 0) result += hours === 1 ? "1 Hr" : `${hours} Hrs`;
//     if (minutes > 0) {
//       if (result) result += " ";
//       result += minutes === 1 ? "1 Min" : `${minutes} Mins`;
//     }
//     return result || "0 Min";
//   };

//   const getStartAssessmentApiFunc = async () => {
//     try {
//       const res = await getStartAssessment(token, assessmentId);

//       if (res?.data?.current_logs) {
//         const previousTabSwitches = res.data.current_logs.tab_switches || 0;
//         const previousMinimizes = res.data.current_logs.minimizes || 0;
//         const previousTotalViolations = previousTabSwitches + previousMinimizes;

//         setTabSwitchCount(previousTabSwitches);
//         setMinimizeCount(previousMinimizes);
//         setTotalViolations(previousTotalViolations);
//       }

//       const questionsData = [];
//       let globalId = 1;

//       const assessmentResponse = res?.data?.assessment_details;
//       const assessmentUserResponse = res?.data?.user_details;
//       if (assessmentResponse) {
//         setAssessmentDatas((prev) => ({
//           ...prev,
//           monthYear: formatToMonthYear(assessmentResponse.month_year),
//           category: getCategoryName(assessmentResponse.category),
//           test_type:
//             assessmentResponse?.test_type?.toLowerCase() === "mcq"
//               ? "MCQ"
//               : assessmentResponse?.test_type?.toLowerCase() === "descriptive"
//               ? "Descriptive"
//               : "Hybrid(MCQ + Descriptive)",
//           exam_name: assessmentResponse.name,
//         }));
//       }

//       if (assessmentUserResponse) {
//         setAssessmentDatas((prev) => ({
//           ...prev,
//           studentName: assessmentUserResponse.name,
//           studentId: assessmentUserResponse.user_id,
//           course: assessmentUserResponse.course,
//           year: assessmentUserResponse.year,
//         }));
//       }

//       if (res?.data?.assessment_details?.section_data) {
//         const { start_time, end_time, duration, total_marks } =
//           res.data.assessment_details;

//         setCurrentEndTime(end_time);
//         updateTimeRemainingFromEndTime(end_time);

//         setCurrentDuration(duration);
//         setTotalDuration(formatDuration(duration));
//         setTotalMarks(total_marks);

//         const sections = res.data.assessment_details.section_data;
//         sections.forEach((section) => {
//           const sectionTitle = section.section_name || "Untitled Section";
//           if (section.questions && Array.isArray(section.questions)) {
//             section.questions.forEach((questionItem) => {
//               const questionData = questionItem.question_id;
//               if (questionData && questionData.question_type === "mcq") {
//                 const optionsObj = questionData.options || {};
//                 const optionsArray = [];
//                 const optionKeys = ["A", "B", "C", "D"];
//                 optionKeys.forEach((key) => {
//                   if (optionsObj[key] && optionsObj[key].trim() !== "") {
//                     optionsArray.push(optionsObj[key]);
//                   }
//                 });
//                 if (optionsArray.length === 4) {
//                   const answerMap = { A: 0, B: 1, C: 2, D: 3 };
//                   const correctAnswerIndex =
//                     answerMap[questionData.answer] || 0;
//                   questionsData.push({
//                     id: globalId++,
//                     questionId: questionData.id,
//                     question: questionData.question || "Question not available",
//                     options: optionsArray,
//                     correctAnswer: correctAnswerIndex,
//                     sectionTitle: sectionTitle,
//                   });
//                 }
//               }
//             });
//           }
//         });
//       }
//       setQuestions(questionsData);
//     } catch (error) {
//       setQuestions([]);
//     }
//   };

//   useEffect(() => {
//     if (questions.length > 0 && !isExamLocked && !isViolationSubmitInProgress) {
//       if (questionStartTime !== null) {
//         const previousQuestionId = currentQuestion;
//         const timeSpentOnPrevious = Math.floor(
//           (Date.now() - questionStartTime) / 1000
//         );
//         setQuestionTimeSpent((prev) => ({
//           ...prev,
//           [previousQuestionId]:
//             (prev[previousQuestionId] || 0) + timeSpentOnPrevious,
//         }));
//       }
//       setQuestionStartTime(Date.now());
//     }
//   }, [
//     currentQuestion,
//     questions.length,
//     isExamLocked,
//     isViolationSubmitInProgress,
//   ]);

//   useEffect(() => {
//     const handleStorageChange = (e) => {
//       if (e.key === "assessmentCompleted" && e.newValue) {
//         try {
//           const data = JSON.parse(e.newValue);
//           if (data.assessmentId === assessmentId) {
//             console.log("Refreshing main window...");
//             window.location.reload();
//           }
//         } catch (error) {
//           console.log("Error parsing storage data:", error);
//         }
//       }
//     };

//     window.addEventListener("storage", handleStorageChange);

//     return () => {
//       window.removeEventListener("storage", handleStorageChange);
//     };
//   }, [assessmentId]);

//   useEffect(() => {
//     if (isExamLocked || isViolationSubmitInProgress) return;
//     const currentQuestionId = currentQuestion + 1;
//     setViewedQuestions((prev) => {
//       const newSet = new Set(prev);
//       newSet.add(currentQuestionId);
//       return newSet;
//     });
//   }, [currentQuestion, isExamLocked, isViolationSubmitInProgress]);

//   useEffect(() => {
//     if (
//       !isOpen ||
//       timeRemaining <= 0 ||
//       isAutoSubmitting ||
//       isViolationSubmitInProgress ||
//       isSubmitting ||
//       isExamLocked
//     )
//       return;

//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }

//     timerRef.current = setInterval(() => {
//       setTimeRemaining((prev) => {
//         if (prev <= 1) {
//           if (timerRef.current) {
//             clearInterval(timerRef.current);
//             timerRef.current = null;
//           }

//           if (
//             !isAutoSubmitting &&
//             !isSubmitting &&
//             !isViolationSubmitInProgress
//           ) {
//             setTimeout(() => {
//               handleTimeOverSubmit();
//             }, 0);
//           }
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);

//     return () => {
//       if (timerRef.current) {
//         clearInterval(timerRef.current);
//         timerRef.current = null;
//       }
//     };
//   }, [isOpen, timeRemaining]);

//   const handleTimeOverSubmit = async () => {
//     if (
//       isSubmitting ||
//       isAutoSubmitting ||
//       isExamLocked ||
//       isViolationSubmitInProgress ||
//       submissionInProgressRef.current
//     )
//       return;

//     submissionInProgressRef.current = true;
//     setIsAutoSubmitting(true);
//     setIsShowTimeoverPopup(true);

//     localStorage.setItem(
//       "assessmentCompleted",
//       JSON.stringify({
//         assessmentId: assessmentId,
//         timestamp: Date.now(),
//       })
//     );

//     await submitExamFunc();
//     submissionInProgressRef.current = false;
//   };

//   const submitExamFunc = async (isViolationSubmit = false) => {
//     if (isSubmitting || isAutoSubmitting || isExamLocked) return;

//     setIsSubmitting(true);

//     const answerMap = { 0: "A", 1: "B", 2: "C", 3: "D" };
//     const sectionsMap = new Map();
//     let totalQuestions = 0;
//     let mcqAttempted = 0;
//     let totalObtainedMarks = 0;
//     let mcqMarks = 0;

//     questions.forEach((question, index) => {
//       const sectionName = question.sectionTitle;
//       const questionNumber = index + 1;
//       const questionId =
//         question.questionId?.toString() || question.id.toString();
//       const userAnswer = answers[questionNumber];
//       const timeSpent = questionTimeSpent[index] || 0;
//       const isAttempted = userAnswer !== undefined;
//       const isTryLater = tryLaterQuestions.has(questionNumber);
//       const isViewed = viewedQuestions.has(questionNumber);

//       totalQuestions++;
//       if (isAttempted) {
//         mcqAttempted++;
//       }

//       const obtainedMarks =
//         isAttempted && userAnswer === question.correctAnswer ? 1 : 0;
//       totalObtainedMarks += obtainedMarks;
//       mcqMarks = totalObtainedMarks;

//       let status = "not-viewed";
//       if (isAttempted) status = "answered";
//       else if (isTryLater) status = "try-later";
//       else if (isViewed) status = "viewed";

//       const questionObj = {
//         question_id: questionId,
//         max_marks: 1,
//         obtained_marks: obtainedMarks,
//         not_attempted: !isAttempted,
//         sub_questions: [],
//         status: status,
//         user_answer: isAttempted ? answerMap[userAnswer] : "",
//         is_try_later: isTryLater,
//         is_viewed: isViewed,
//         question_number: questionNumber,
//         time_spent: timeSpent,
//       };

//       if (!sectionsMap.has(sectionName)) {
//         sectionsMap.set(sectionName, {
//           section_name: sectionName,
//           total_marks: 0,
//           obtained_marks: 0,
//           questions: [],
//         });
//       }

//       const section = sectionsMap.get(sectionName);
//       section.questions.push(questionObj);
//       section.total_marks += 1;
//       section.obtained_marks += obtainedMarks;
//     });

//     const notAttempted = totalQuestions - mcqAttempted;
//     const percentage =
//       totalQuestions > 0
//         ? Number(((totalObtainedMarks / totalQuestions) * 100).toFixed(2))
//         : 0;

//     try {
//       const res = await submitExamApi(token, {
//         assessment_id: assessmentId,
//         responses: Array.from(sectionsMap.values()),
//         marks: totalObtainedMarks,
//         max_marks: totalQuestions,
//         mcq_attempted: mcqAttempted,
//         mcq_marks: totalObtainedMarks,
//         not_attempted: notAttempted,
//         total_attempted: mcqAttempted,
//         percentage: percentage,
//       });

//       if (res) {
//         localStorage.setItem(
//           "assessmentCompleted",
//           JSON.stringify({
//             assessmentId: assessmentId,
//             timestamp: Date.now(),
//           })
//         );

//         setTimeout(() => {
//           localStorage.removeItem("assessmentCompleted");
//         }, 3000);

//         setIsShowSubmitConfirmationPopup(false);
//         setIsShowEscapeWarningPopup(false);
//         setIsShowExamDetailsPopup(false);

//         setCommonSuccessPopup(true);

//         setTimeout(() => {
//           safeExitFullscreen();
//           onClose();
//           window.close();
//         }, 2000);
//       }
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setIsSubmitting(false);
//       setIsAutoSubmitting(false);
//     }
//   };

//   const saveProgress = async (updatedAnswers) => {
//     if (!questions.length || isExamLocked || isViolationSubmitInProgress)
//       return;

//     try {
//       const answerMap = { 0: "A", 1: "B", 2: "C", 3: "D" };
//       const sectionsMap = new Map();

//       questions.forEach((question, index) => {
//         const sectionName = question.sectionTitle;
//         const questionNumber = index + 1;
//         const questionId =
//           question.questionId?.toString() || question.id.toString();
//         const userAnswer = updatedAnswers[questionNumber];
//         const isAttempted = userAnswer !== undefined;
//         const isTryLater = tryLaterQuestions.has(questionNumber);
//         const isViewed = viewedQuestions.has(questionNumber);

//         let status = "not-viewed";
//         if (isAttempted) status = "answered";
//         else if (isTryLater) status = "try-later";
//         else if (isViewed) status = "viewed";

//         const obtainedMarks =
//           isAttempted && userAnswer === question.correctAnswer ? 1 : 0;

//         const questionObj = {
//           question_id: questionId,
//           max_marks: 1,
//           obtained_marks: obtainedMarks,
//           not_attempted: !isAttempted,
//           sub_questions: [],
//           status: status,
//           user_answer: isAttempted ? answerMap[userAnswer] : "",
//           is_try_later: isTryLater,
//           is_viewed: isViewed,
//           question_number: questionNumber,
//         };

//         if (!sectionsMap.has(sectionName)) {
//           sectionsMap.set(sectionName, {
//             section_name: sectionName,
//             total_marks: 0,
//             obtained_marks: 0,
//             questions: [],
//           });
//         }

//         const section = sectionsMap.get(sectionName);
//         section.questions.push(questionObj);
//         section.total_marks += 1;
//         section.obtained_marks += obtainedMarks;
//       });

//       const response = await submitAssessmentProgress(token, {
//         assessment_id: assessmentId,
//         progress_data: Array.from(sectionsMap.values()),
//       });

//       if (response.ok) {
//         const data = await response.json();
//         if (data?.end_time) {
//           const newEndTime = data.end_time;

//           if (currentEndTime !== newEndTime) {
//             setCurrentEndTime(newEndTime);

//             const now = new Date();
//             const endDate = new Date(
//               newEndTime.endsWith("Z") ? newEndTime : newEndTime + "Z"
//             );
//             const newTimeRemaining = Math.max(
//               0,
//               Math.floor((endDate - now) / 1000)
//             );
//             setTimeRemaining(newTimeRemaining);
//           }
//         }

//         if (data?.duration) {
//           const newDuration = data.duration;

//           if (currentDuration !== newDuration) {
//             setCurrentDuration(newDuration);
//             setTotalDuration(formatDuration(newDuration));
//           }
//         }
//       }
//     } catch (error) {
//       console.log("Error saving progress:", error);
//     }
//   };

//   const handleAnswerSelect = async (questionId, optionIndex) => {
//     if (isExamLocked || isViolationSubmitInProgress) return;

//     const updatedAnswers = { ...answers, [questionId]: optionIndex };
//     setAnswers(updatedAnswers);
//     await saveProgress(updatedAnswers);
//   };

//   const handleTryLater = () => {
//     if (isExamLocked || isViolationSubmitInProgress) return;
//     const currentQuestionId = currentQuestion + 1;
//     setTryLaterQuestions((prev) => {
//       const newSet = new Set(prev);
//       newSet.add(currentQuestionId);
//       return newSet;
//     });
//     if (currentQuestion < questions.length - 1) {
//       setCurrentQuestion((prev) => prev + 1);
//     }
//   };

//   const handleClearQuestion = async () => {
//     if (isExamLocked || isViolationSubmitInProgress) return;

//     const currentQuestionId = currentQuestion + 1;

//     const updatedAnswers = { ...answers };
//     delete updatedAnswers[currentQuestionId];

//     const updatedTryLater = new Set(tryLaterQuestions);
//     updatedTryLater.delete(currentQuestionId);

//     setAnswers(updatedAnswers);
//     setTryLaterQuestions(updatedTryLater);

//     await saveProgress(updatedAnswers);
//   };

//   const getRemainingSeconds = (startTime, endTime) => {
//     if (!startTime || !endTime) return 0;
//     const now = new Date();
//     const endDate = new Date(endTime.endsWith("Z") ? endTime : endTime + "Z");
//     return Math.max(0, Math.floor((endDate - now) / 1000));
//   };

//   const formatTime = (seconds) => {
//     if (!seconds && seconds !== 0)
//       return { hours: "00", minutes: "00", seconds: "00" };
//     return {
//       hours: Math.floor(seconds / 3600)
//         .toString()
//         .padStart(2, "0"),
//       minutes: Math.floor((seconds % 3600) / 60)
//         .toString()
//         .padStart(2, "0"),
//       seconds: (seconds % 60).toString().padStart(2, "0"),
//     };
//   };

//   const getQuestionStatus = (index) => {
//     const questionId = index + 1;
//     if (answers[questionId] !== undefined) return "answered";
//     if (tryLaterQuestions.has(questionId)) return "try-later";
//     if (viewedQuestions.has(questionId)) return "viewed";
//     return "not-viewed";
//   };

//   const hasAnyAnswer = Object.keys(answers).length > 0;

//   const lockOverlayStyles = {
//     position: "fixed",
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     backgroundColor: "rgba(0, 0, 0, 0.5)",
//     zIndex: 999999,
//     display: "flex",
//     justifyContent: "center",
//     alignItems: "center",
//     color: "white",
//     textAlign: "center",
//     pointerEvents: "all",
//   };

//   const lockContentStyles = {
//     backgroundColor: "#ffffff",
//     padding: "30px",
//     borderRadius: "8px",
//     maxWidth: "400px",
//     width: "90%",
//     color: "#333",
//   };

//   const continueButtonStyles = {
//     backgroundColor: lockButtonEnabled ? "#4CAF50" : "#cccccc",
//     color: "white",
//     border: "none",
//     padding: "12px 30px",
//     borderRadius: "5px",
//     fontSize: "16px",
//     fontWeight: "bold",
//     cursor: lockButtonEnabled ? "pointer" : "not-allowed",
//     marginTop: "20px",
//     transition: "background-color 0.3s",
//   };

//   if (!isOpen) return null;

//   return (
//     <div
//       ref={examContainerRef}
//       className="exam-popup-overlay"
//       tabIndex={0}
//       onKeyDown={handleKeyDown}
//       style={{
//         position: "fixed",
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         zIndex: 9999,
//         backgroundColor: "#fff",
//         pointerEvents:
//           isExamLocked || isViolationSubmitInProgress ? "none" : "auto",
//         opacity: 1,
//         outline: "none",
//       }}>
//       {fullscreenError && (
//         <div
//           style={{
//             position: "fixed",
//             top: "20px",
//             left: "50%",
//             transform: "translateX(-50%)",
//             backgroundColor: "#ff9800",
//             color: "white",
//             padding: "10px 20px",
//             borderRadius: "5px",
//             zIndex: 10003,
//           }}>
//           {fullscreenError}
//         </div>
//       )}

//       {showProctorWarning &&
//         !isAutoSubmitting &&
//         !isViolationSubmitInProgress && (
//           <div
//             style={{
//               position: "fixed",
//               top: "50%",
//               left: "50%",
//               transform: "translate(-50%, -50%)",
//               backgroundColor: "#f44336",
//               color: "white",
//               padding: "20px 40px",
//               borderRadius: "8px",
//               zIndex: 1000000,
//               boxShadow: "0 8px 16px rgba(0,0,0,0.3)",
//               animation: "pulseWarning 0.5s ease-in-out",
//               fontSize: "18px",
//               fontWeight: "bold",
//               textAlign: "center",
//               maxWidth: "500px",
//               width: "90%",
//               border: "2px solid white",
//               pointerEvents: "none",
//             }}>
//             <strong>Warning:</strong> {proctorWarningMessage}
//           </div>
//         )}

//       {isExamLocked && (
//         <div style={lockOverlayStyles}>
//           <div style={lockContentStyles}>
//             <h2 style={{ marginBottom: "15px", color: "#d32f2f" }}>
//               🔒 Exam Locked
//             </h2>
//             <p style={{ fontSize: "16px", marginBottom: "10px" }}>
//               {lockMessage}
//             </p>
//             {!lockButtonEnabled && lockSecondsRemaining > 0 && (
//               <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
//                 Time remaining: {lockSecondsRemaining} seconds
//               </p>
//             )}
//             <button
//               onClick={handleContinueFromLock}
//               disabled={!lockButtonEnabled}
//               style={continueButtonStyles}>
//               {lockButtonEnabled ? "Continue Exam" : "Please wait..."}
//             </button>
//           </div>
//         </div>
//       )}

//       <div
//         className="exam-popup-container"
//         style={{
//           height: "100vh",
//           display: "flex",
//           flexDirection: "column",
//           filter: isExamLocked ? "blur(2px)" : "none",
//           transition: "filter 0.3s ease",
//           pointerEvents:
//             isExamLocked || isViolationSubmitInProgress ? "none" : "auto",
//         }}>
//         <div className="exam-header">
//           <div className="exam-title">
//             <h1>{assessmentDatas.exam_name}</h1>
//             {assessmentDatas.monthYear && (
//               <h2>
//                 {assessmentDatas.monthYear} | {assessmentDatas.category} |{" "}
//                 {assessmentDatas.test_type}
//               </h2>
//             )}
//           </div>
//           <div className="duration-cards-wrapper">
//             <div className="duartion-card">
//               <div className="duration-text">Duration : {totalDuration}</div>
//             </div>
//             <div className="marks-card">
//               <div className="marks-text">{totalMarks} Marks</div>
//             </div>
//           </div>
//         </div>

//         <div
//           className="exam-content-wrapper"
//           style={{ flex: 1, display: "flex", overflow: "hidden" }}>
//           <div
//             className="question-section-main"
//             style={{ flex: 1, overflow: "auto" }}>
//             <div className="question-section-main-wrapper">
//               <div className="section-title">
//                 <h3>{questions[currentQuestion]?.sectionTitle}</h3>
//               </div>

//               {questions.length > 0 && (
//                 <div className="question-content-wrapper">
//                   <div className="question-text-wrapper">
//                     <div className="question-text-content">
//                       {currentQuestion + 1}.{" "}
//                       {questions[currentQuestion].question}
//                     </div>
//                   </div>

//                   <div className="options-list">
//                     {questions[currentQuestion].options.map((option, index) => (
//                       <div
//                         key={index}
//                         className={`option-row ${
//                           answers[questions[currentQuestion].id] === index
//                             ? "selected"
//                             : ""
//                         }`}
//                         onClick={() =>
//                           handleAnswerSelect(
//                             questions[currentQuestion].id,
//                             index
//                           )
//                         }>
//                         <div className="option-checkbox">
//                           <div className="checkbox-inner">
//                             {answers[questions[currentQuestion].id] ===
//                               index && <div className="checkmark">.</div>}
//                           </div>
//                         </div>
//                         <div className="option-text-value">{option}</div>
//                       </div>
//                     ))}
//                   </div>

//                   <div className="navigation-buttons">
//                     <div className="nav-left">
//                       <button
//                         className="nav-button secondary-btn"
//                         onClick={handleTryLater}
//                         disabled={
//                           isSubmitting ||
//                           isAutoSubmitting ||
//                           isExamLocked ||
//                           isViolationSubmitInProgress ||
//                           answers[questions[currentQuestion]?.id] !== undefined
//                         }>
//                         Try Later
//                       </button>
//                       <button
//                         className="nav-button clear-btn"
//                         onClick={handleClearQuestion}
//                         disabled={
//                           isSubmitting ||
//                           isAutoSubmitting ||
//                           isExamLocked ||
//                           isViolationSubmitInProgress ||
//                           (answers[questions[currentQuestion]?.id] ===
//                             undefined &&
//                             !tryLaterQuestions.has(currentQuestion + 1))
//                         }>
//                         Clear
//                       </button>
//                     </div>
//                     <div className="nav-right">
//                       <button
//                         className="nav-button previous-btn"
//                         onClick={() =>
//                           setCurrentQuestion((prev) => Math.max(0, prev - 1))
//                         }
//                         disabled={
//                           currentQuestion === 0 ||
//                           isSubmitting ||
//                           isAutoSubmitting ||
//                           isExamLocked ||
//                           isViolationSubmitInProgress
//                         }>
//                         Previous
//                       </button>
//                       <button
//                         className="nav-button next-btn"
//                         onClick={() =>
//                           setCurrentQuestion((prev) =>
//                             Math.min(questions.length - 1, prev + 1)
//                           )
//                         }
//                         disabled={
//                           currentQuestion === questions.length - 1 ||
//                           isSubmitting ||
//                           isAutoSubmitting ||
//                           isExamLocked ||
//                           isViolationSubmitInProgress
//                         }>
//                         Next
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="sidebar-panel">
//             <div className="timer-section">
//               <div className="remaining-time">
//                 <h4>Remaining Time</h4>
//                 <div className="time-display">
//                   <div className="time-section">
//                     <div className="time-value">
//                       {formatTime(timeRemaining).hours}
//                     </div>
//                     <div className="time-label">Hours</div>
//                   </div>
//                   <div className="time-section">
//                     <div className="time-value">
//                       {formatTime(timeRemaining).minutes}
//                     </div>
//                     <div className="time-label">Minutes</div>
//                   </div>
//                   <div className="time-section">
//                     <div className="time-value">
//                       {formatTime(timeRemaining).seconds}
//                     </div>
//                     <div className="time-label">Seconds</div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="progress-info">
//               <div className="questions-count">
//                 <img
//                   src="/assests/svg/questionMarkIcon.svg"
//                   alt="question icon"
//                 />
//                 Questions: {Object.keys(answers).length} out of{" "}
//                 {questions.length}
//               </div>

//               <div className="questions-grid-panel">
//                 <div className="grid-numbers">
//                   {questions.map((_, index) => (
//                     <div
//                       key={index}
//                       className={`grid-number ${getQuestionStatus(index)} ${
//                         index === currentQuestion ? "current" : ""
//                       }`}
//                       onClick={() =>
//                         !isExamLocked &&
//                         !isViolationSubmitInProgress &&
//                         setCurrentQuestion(index)
//                       }>
//                       {index + 1}
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               <div className="status-indicators">
//                 {[
//                   { class: "answered-box", label: "Answered" },
//                   { class: "try-later-box", label: "Try Later" },
//                   { class: "not-viewed-box", label: "Not Viewed" },
//                   { class: "viewed-box", label: "Viewed" },
//                 ].map(({ class: cls, label }) => (
//                   <div key={label} className="indicator-item">
//                     <div className={`indicator-box ${cls}`}></div>
//                     <span>{label}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="submit-panel">
//               <button
//                 className="submit-assessment"
//                 onClick={() => {
//                   setIsShowExamDetailsPopup(true);
//                   if (questionStartTime !== null) {
//                     const timeSpent = Math.floor(
//                       (Date.now() - questionStartTime) / 1000
//                     );
//                     setQuestionTimeSpent((prev) => ({
//                       ...prev,
//                       [currentQuestion]:
//                         (prev[currentQuestion] || 0) + timeSpent,
//                     }));
//                   }
//                 }}>
//                 {isSubmitting || isAutoSubmitting
//                   ? "Submitting..."
//                   : "Submit Assessment"}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {isShowEscapeWarningPopup &&
//         !isExamLocked &&
//         !isViolationSubmitInProgress && (
//           <EscapeWarningPopup
//             isOpen={isShowEscapeWarningPopup}
//             onContinue={handleContinueExam}
//             message="You attempted to exit the exam. Please click below to continue your exam."
//           />
//         )}

//       {isShowGuidelinesPopup && (
//         <ExamInstructionsModal
//           open={isShowGuidelinesPopup}
//           onClose={handleGuidelinesAgree}
//           instructions={instructionsData.instructions}
//           description={instructionsData.description}
//         />
//       )}

//       {isShowEnterFullscreenPopup && (
//         <EnterFullscreenPopup
//           isOpen={isShowEnterFullscreenPopup}
//           onStartExam={handleEnterFullscreenAndStart}
//           onRetry={retryFullscreen}
//           hasInstructions={hasInstructions}
//           error={fullscreenError}
//           message={
//             hasInstructions
//               ? "You have already agreed to the exam instructions. Please click below to enter fullscreen and continue your exam."
//               : "Please click below to enter fullscreen mode and start your exam."
//           }
//         />
//       )}

//       {isShowExamDetailsPopup && !isViolationSubmitInProgress && (
//         <AssessmentDetailsPopup
//           isOpen={isShowExamDetailsPopup}
//           answers={answers}
//           questions={questions}
//           assessmentDatas={assessmentDatas}
//           questionTimeSpent={questionTimeSpent}
//           onClose={() => setIsShowExamDetailsPopup(false)}
//           onSubmit={() => {
//             setIsShowExamDetailsPopup(false);
//             setIsShowSubmitConfirmationPopup(true);
//           }}
//         />
//       )}

//       {isShowSubmitConfirmationPopup && !isViolationSubmitInProgress && (
//         <AssessmentSubmitConfirmationPopup
//           isOpen={isShowSubmitConfirmationPopup}
//           onClose={() => setIsShowSubmitConfirmationPopup(false)}
//           onSubmit={submitExamFunc}
//         />
//       )}

//       {isCommonSuccessPopup && (
//         <CommonSuccessPopup
//           isOpen={isCommonSuccessPopup}
//           onClose={() => {
//             setCommonSuccessPopup(false);
//             onClose();
//           }}
//           innerText="Your assessment has been submitted successfully."
//         />
//       )}

//       {isShowTimeoverPopup && (
//         <TimeoverPopup
//           isOpen={isShowTimeoverPopup}
//           answers={answers}
//           questions={questions}
//           assessmentDatas={assessmentDatas}
//           questionTimeSpent={questionTimeSpent}
//           onClose={() => setIsShowTimeoverPopup(false)}
//         />
//       )}
//     </div>
//   );
// };

// export default ExamPopup;

"use client";

import React, { useState, useEffect, useRef } from "react";
import "../styles/scss/components/examPopup.scss";
import ExamInstructionsModal from "./examInstructionPopup";
import AssessmentDetailsPopup from "./assessmentDetailsPopup";
import TimeoverPopup from "./timeoverPopup";
import AssessmentSubmitConfirmationPopup from "./assessmentSubmitConfirmationPopup";
import CommonSuccessPopup from "./commonSuccessPopup";
import Cookies from "js-cookie";
import {
  getAssessmentProgress,
  getAssessmentTiming,
  getStartAssessment,
  submitAssessmentProgress,
  submitExamApi,
  saveAssessmentLogs,
  getAssessmentLogs,
  getConfigureRules,
} from "../helper/apicalls/components/assessment";
import { useParams, usePathname } from "next/navigation";
import EscapeWarningPopup from "../helper/apicalls/components/escapeWarningPopup";
import Image from "next/image";
import powerIcon from "../../public/assests/svg/batteryIcon.svg";
import bellIcon from "../../public/assests/svg/bellIcon.svg";
import checkMark from "../../public/assests/svg/checkMarkIcon.svg";
import noEntryIcon from "../../public/assests/svg/noEntryIcon.svg";
import signalIcon from "../../public/assests/svg/signalIcon.svg";
import handRaiseIcon from "../../public/assests/svg/handleRaiseIcon.svg";
import infoIcon from "../../public/assests/svg/infoIcon.svg";

const EnterFullscreenPopup = ({
  isOpen,
  onStartExam,
  hasInstructions,
  message,
  error,
  onRetry,
  assessmentDetails,
}) => {
  if (!isOpen) return null;

  const testType = (assessmentDetails?.test_type || "").toLowerCase();
  const showMcqCard = false;

  const mcqIsOnline = Boolean(assessmentDetails?.mcq_publish_type_online);
  const mcqIsEQuestionPaper = Boolean(assessmentDetails?.mcq_online_paper);
  const descriptiveIsOnline = Boolean(
    assessmentDetails?.descriptive_publish_type_online
  );
  const descriptiveIsEQuestionPaper = Boolean(
    assessmentDetails?.descriptive_online_paper
  );

  const hasDescriptiveSection =
    descriptiveIsOnline || descriptiveIsEQuestionPaper;
  const showDescriptiveCard =
    testType === "descriptive" ||
    (testType === "hybrid" && hasDescriptiveSection);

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

  return (
    <div className="enter-fullscreen-popup-overlay">
      <div className="enter-fullscreen-popup-container">
        <div className="enter-fullscreen-popup-container-wrapper">
          <h2>{hasInstructions ? "Continue Exam" : "Start Exam"}</h2>
          {(showMcqCard || showDescriptiveCard) && (
            <div className="exam-phase-cards">
              {showMcqCard && (
                <div className="exam-phase-card">
                  <div className="exam-phase-card-title">
                    MCQ SECTION (
                    {getModeLabel(mcqIsOnline, mcqIsEQuestionPaper)})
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
                    DESCRIPTIVE SECTION (
                    {getModeLabel(
                      descriptiveIsOnline,
                      descriptiveIsEQuestionPaper
                    )}
                    )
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
                          Total Marks:{" "}
                          {assessmentDetails?.descriptive_marks || 0} Marks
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
              <li>⏳ Second Instance: A 10-second penalty will be applied.</li>
              <li>
                🔒 Third Instance: The system will lock your exam for 30
                seconds. Please note that the main timer will not pause during
                this time.
              </li>
              <li>
                ❌ Fourth Instance: The system will immediately auto-submit your
                exam and terminate your session.
              </li>
            </ul>
          </div>

          <div className="important-exam-guidelines">
            <div className="important-exam-guidelines-title">
              <Image width={20} height={20} alt="" src={infoIcon} /> IMPORTANT
              EXAM GUIDELINES
            </div>
            <div className="important-exam-guidelines">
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

          <p className="popup-message">{message}</p>
          {error && (
            <p
              className="error-message"
              style={{ color: "#f44336", marginBottom: "15px" }}>
              {error}
            </p>
          )}
          <div className="popup-actions">
            <button
              className="start-exam-button"
              onClick={onStartExam}
              style={{
                backgroundColor: "#4CAF50",
                color: "white",
                padding: "12px 30px",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "16px",
                fontWeight: "bold",
              }}>
              {hasInstructions ? "Continue to Exam" : "Start Exam"}
            </button>
            {error && onRetry && (
              <button
                className="retry-button"
                onClick={onRetry}
                style={{
                  backgroundColor: "#ff9800",
                  color: "white",
                  padding: "12px 30px",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  marginLeft: "10px",
                }}>
                Retry Fullscreen
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ExamPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const token = Cookies.get("token");
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const assessmentId = pathnames[2];
  const submissionInProgressRef = useRef(false);
  const [examType, setExamType] = useState("");
  const [activeExamView, setActiveExamView] = useState("mcq");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [tryLaterQuestions, setTryLaterQuestions] = useState(new Set());
  const [viewedQuestions, setViewedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState();
  const [totalMarks, setTotalMarks] = useState();
  const [assessmentDatas, setAssessmentDatas] = useState({
    monthYear: "",
    category: "",
    test_type: "",
    exam_name: "",
    studentName: "",
    studentId: "",
    course: "",
    year: "",
  });
  const [totalDuration, setTotalDuration] = useState();
  const [questions, setQuestions] = useState([]);
  const [descriptiveSections, setDescriptiveSections] = useState([]);
  const [isShowGuidelinesPopup, setIsShowGuideLinesPopup] = useState(false);
  const [isShowEnterFullscreenPopup, setIsShowEnterFullscreenPopup] =
    useState(false);
  const [isAggereedGuideLines, setIsAggreedGuideLines] = useState(false);
  const [isShowExamDetailsPopup, setIsShowExamDetailsPopup] = useState(false);
  const [isShowTimeoverPopup, setIsShowTimeoverPopup] = useState(false);
  const [isShowSubmitConfirmationPopup, setIsShowSubmitConfirmationPopup] =
    useState(false);
  const [isCommonSuccessPopup, setCommonSuccessPopup] = useState(false);
  const [isShowEscapeWarningPopup, setIsShowEscapeWarningPopup] =
    useState(false);
  const [questionTimeSpent, setQuestionTimeSpent] = useState({});
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const [showProctorWarning, setShowProctorWarning] = useState(false);
  const [proctorWarningMessage, setProctorWarningMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialProgressLoaded, setInitialProgressLoaded] = useState(false);
  const [lastTabSwitchTime, setLastTabSwitchTime] = useState(null);
  const [lastActiveTabTitle, setLastActiveTabTitle] = useState("");
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [minimizeCount, setMinimizeCount] = useState(0);
  const [isExamLocked, setIsExamLocked] = useState(false);
  const [lockMessage, setLockMessage] = useState("");
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const [escapeAttemptTime, setEscapeAttemptTime] = useState(null);
  const [violationWarningTimeout, setViolationWarningTimeout] = useState(null);
  const [fullscreenRetryCount, setFullscreenRetryCount] = useState(0);
  const [wasFullscreenExited, setWasFullscreenExited] = useState(false);
  const [lockButtonEnabled, setLockButtonEnabled] = useState(false);
  const [lockSecondsRemaining, setLockSecondsRemaining] = useState(0);
  const [isViolationSubmitInProgress, setIsViolationSubmitInProgress] =
    useState(false);
  const [totalViolations, setTotalViolations] = useState(0);
  const [nextActionIndex, setNextActionIndex] = useState(0);
  const [pendingViolations, setPendingViolations] = useState([]);
  const [hasInstructions, setHasInstructions] = useState(false);
  const [instructionsData, setInstructionsData] = useState({
    instructions: "",
    description: "",
  });
  const [currentEndTime, setCurrentEndTime] = useState(null);
  const [currentStartTime, setCurrentStartTime] = useState(null);
  const [currentDuration, setCurrentDuration] = useState(null);
  const [popupAssessmentDetails, setPopupAssessmentDetails] = useState(null);

  const hasAgreedGuidelinesRef = useRef(false);
  const fullscreenAttemptedRef = useRef(false);
  const examContainerRef = useRef(null);
  const timerRef = useRef(null);
  const mcqSubmitInProgressRef = useRef(false);
  const mcqSubmittedLoggedRef = useRef(false);
  const hybridMcqTimeoverPendingRef = useRef(false);
  const finalTimeoverPendingRef = useRef(false);
  const mcqSubmittedStorageKey = assessmentId
    ? `mcqSubmitted_${assessmentId}`
    : null;
  const lockTimerRef = useRef(null);
  const lockCountdownRef = useRef(null);
  const fullscreenCheckIntervalRef = useRef(null);
  const fullscreenRetryTimeoutRef = useRef(null);
  const fullscreenInitiatedRef = useRef(false);
  const wakeLockRef = useRef(null);

  const [configRules, setConfigRules] = useState({
    max_minimize_allowed: 4,
    max_tab_switch_allowed: 4,
    minimize_penalty: [
      { action: "warning", seconds: 0, switch_no: 1 },
      { action: "penalty", seconds: 10, switch_no: 2 },
      { action: "lock", seconds: 30, switch_no: 3 },
      { action: "submit", seconds: 0, switch_no: 4 },
    ],
    tabs_switch_penalty: [
      { action: "warning", seconds: 0, switch_no: 1 },
      { action: "penalty", seconds: 10, switch_no: 2 },
      { action: "lock", seconds: 30, switch_no: 3 },
      { action: "submit", seconds: 0, switch_no: 4 },
    ],
  });

  const onClose = () => {
    safeExitFullscreen();
    setIsOpen(false);
    setIsAggreedGuideLines(false);
    hasAgreedGuidelinesRef.current = false;
    fullscreenInitiatedRef.current = false;
    setWasFullscreenExited(false);
    setTabSwitchCount(0);
    setMinimizeCount(0);
    setTotalViolations(0);
    setNextActionIndex(0);
    setPendingViolations([]);
    setHasInstructions(false);
    setInstructionsData({ instructions: "", description: "" });
    setCurrentEndTime(null);
    setCurrentDuration(null);

    if (fullscreenCheckIntervalRef.current) {
      clearInterval(fullscreenCheckIntervalRef.current);
      fullscreenCheckIntervalRef.current = null;
    }
    if (fullscreenRetryTimeoutRef.current) {
      clearTimeout(fullscreenRetryTimeoutRef.current);
      fullscreenRetryTimeoutRef.current = null;
    }

    setIsShowEscapeWarningPopup(false);
    setIsShowGuideLinesPopup(false);
    setIsShowEnterFullscreenPopup(false);
    setIsShowExamDetailsPopup(false);
    setIsShowTimeoverPopup(false);
    setIsShowSubmitConfirmationPopup(false);
    setCommonSuccessPopup(false);
  };

  const enterFullScreen = async (isRetry = false) => {
    if (document.fullscreenElement) {
      setIsFullscreenActive(true);
      setFullscreenError("");
      setWasFullscreenExited(false);
      return true;
    }

    try {
      const elem = document.documentElement;
      setFullscreenError("");

      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      } else if (elem.mozRequestFullScreen) {
        await elem.mozRequestFullScreen();
      } else {
        throw new Error("Fullscreen API not supported");
      }

      const checkFullscreen = () => {
        if (document.fullscreenElement) {
          setIsFullscreenActive(true);
          setWasFullscreenExited(false);
          setFullscreenRetryCount(0);
          fullscreenInitiatedRef.current = true;
          setFullscreenError("");

          setTimeout(() => {
            if (examContainerRef.current) {
              examContainerRef.current.focus();
            }
          }, 100);

          return true;
        }
        return false;
      };

      if (checkFullscreen()) {
        return true;
      }

      await new Promise((resolve) => setTimeout(resolve, 200));

      if (checkFullscreen()) {
        return true;
      }

      throw new Error("Fullscreen activation verification failed");
    } catch (error) {
      console.log("Fullscreen request failed:", error);

      setIsFullscreenActive(false);

      if (error.name === "TypeError" && error.message.includes("Permissions")) {
        setFullscreenError(
          "Please allow fullscreen mode to continue. Click the button again."
        );
      } else if (!isRetry) {
        setFullscreenError(
          "Failed to enter fullscreen mode. Please try again."
        );
      }

      return false;
    }
  };

  const submitHybridMcqProgressAndContinue = async (skipLog = false) => {
    if (
      examType !== "hybrid" ||
      activeExamView !== "mcq" ||
      !questions.length ||
      isExamLocked ||
      isViolationSubmitInProgress
    ) {
      return;
    }

    const hasDescriptivePaper = Boolean(
      popupAssessmentDetails?.descriptive_online_paper
    );

    if (mcqSubmitInProgressRef.current) return;
    mcqSubmitInProgressRef.current = true;

    try {
      const answerMap = { 0: "A", 1: "B", 2: "C", 3: "D" };
      const sectionsMap = new Map();

      questions.forEach((question, index) => {
        const sectionName = question.sectionTitle;
        const questionNumber = index + 1;
        const questionId =
          question.questionId?.toString() || question.id.toString();
        const userAnswer = answers[questionNumber];
        const isAttempted = userAnswer !== undefined;
        const isTryLater = tryLaterQuestions.has(questionNumber);
        const isViewed = viewedQuestions.has(questionNumber);

        let status = "not-viewed";
        if (isAttempted) status = "answered";
        else if (isTryLater) status = "try-later";
        else if (isViewed) status = "viewed";

        const obtainedMarks =
          isAttempted && userAnswer === question.correctAnswer ? 1 : 0;

        const questionObj = {
          question_id: questionId,
          max_marks: 1,
          obtained_marks: obtainedMarks,
          not_attempted: !isAttempted,
          sub_questions: [],
          status: status,
          user_answer: isAttempted ? answerMap[userAnswer] : "",
          is_try_later: isTryLater,
          is_viewed: isViewed,
          question_number: questionNumber,
        };

        if (!sectionsMap.has(sectionName)) {
          sectionsMap.set(sectionName, {
            section_name: sectionName,
            total_marks: 0,
            obtained_marks: 0,
            questions: [],
          });
        }

        const section = sectionsMap.get(sectionName);
        section.questions.push(questionObj);
        section.total_marks += 1;
        section.obtained_marks += obtainedMarks;
      });

      const response = await submitAssessmentProgress(token, {
        assessment_id: assessmentId,
        progress_data: Array.from(sectionsMap.values()),
        isMcqSubmitted: true,
        is_mcq_submitted: true,
      });

      if (response.ok) {
        const data = await response.json();

        if (data?.end_time || data?.duration != null || data?.mcq_duration != null) {
          applyAssessmentTimingFromDetails(data);
        }

        setIsShowSubmitConfirmationPopup(false);
        setIsShowEscapeWarningPopup(false);
        setIsShowExamDetailsPopup(false);

        if (!skipLog) {
          await logMcqSubmittedOnce("mcq_submitted", "MCQ section submitted");
        }

        if (hasDescriptivePaper && !hybridMcqTimeoverPendingRef.current) {
          setActiveExamView("descriptive");
        }
      }
    } catch (error) {
      console.log("Error updating MCQ submitted flag:", error);
    } finally {
      mcqSubmitInProgressRef.current = false;
    }
  };

  const retryFullscreen = async () => {
    if (fullscreenRetryCount >= 3) {
      setFullscreenError(
        "Unable to enter fullscreen mode after multiple attempts. Please refresh the page."
      );
      return;
    }

    setFullscreenRetryCount((prev) => prev + 1);
    const success = await enterFullScreen(true);

    if (!success) {
      setFullscreenError(
        `Fullscreen failed (attempt ${
          fullscreenRetryCount + 1
        }/3). Please ensure your browser allows fullscreen.`
      );
    }
  };

  const safeExitFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        setWasFullscreenExited(false);

        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
        setIsFullscreenActive(false);
      }
    } catch (error) {
      console.log("Error exiting fullscreen:", error);
    }
  };

  const handleContinueFromLock = async () => {
    if (!lockButtonEnabled) return;

    setIsExamLocked(false);
    setLockButtonEnabled(false);

    const success = await enterFullScreen(true);

    if (success) {
      setTimeout(() => {
        if (examContainerRef.current) {
          examContainerRef.current.focus();
        }
      }, 100);
    }
  };

  useEffect(() => {
    if (!isOpen || !isAggereedGuideLines || isExamLocked) return;

    const handleFullScreenChange = () => {
      const isFullscreen = !!document.fullscreenElement;
      setIsFullscreenActive(isFullscreen);

      if (
        !isFullscreen &&
        isOpen &&
        !isExamLocked &&
        !isShowEscapeWarningPopup &&
        isAggereedGuideLines &&
        fullscreenInitiatedRef.current &&
        !wasFullscreenExited
      ) {
        setWasFullscreenExited(true);

        const newMinimizeCount = minimizeCount + 1;
        const newTotalViolations = totalViolations + 1;

        setMinimizeCount(newMinimizeCount);
        setTotalViolations(newTotalViolations);

        saveAssessmentLogsFunc(
          "fullscreen_exit_attempt",
          "User exited fullscreen mode (counted as minimize)",
          0,
          {
            tabSwitchCount: tabSwitchCount,
            minimizeCount: newMinimizeCount,
            totalViolations: newTotalViolations,
          }
        );

        handleViolationAction("minimize", newTotalViolations);

        setIsShowEscapeWarningPopup(true);
      }
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
    document.addEventListener("mozfullscreenchange", handleFullScreenChange);
    document.addEventListener("MSFullscreenChange", handleFullScreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullScreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullScreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullScreenChange
      );
    };
  }, [
    isOpen,
    isAggereedGuideLines,
    isExamLocked,
    isShowEscapeWarningPopup,
    wasFullscreenExited,
    minimizeCount,
    totalViolations,
    tabSwitchCount,
  ]);

  useEffect(() => {
    if (isExamLocked && isShowEscapeWarningPopup) {
      setIsShowEscapeWarningPopup(false);
    }
  }, [isExamLocked]);

  useEffect(() => {
    if (!isOpen || !isAggereedGuideLines || isExamLocked) return;

    const handleVisibilityChange = () => {
      if (isExamLocked || isViolationSubmitInProgress) return;

      if (document.hidden) {
        setLastTabSwitchTime(Date.now());
        setLastActiveTabTitle(document.title);

        const newTabSwitchCount = tabSwitchCount + 1;
        const newTotalViolations = totalViolations + 1;

        setTabSwitchCount(newTabSwitchCount);
        setTotalViolations(newTotalViolations);

        saveAssessmentLogsFunc(
          "tab_switch",
          "User switched to another tab",
          0,
          {
            tabSwitchCount: newTabSwitchCount,
            minimizeCount: minimizeCount,
            totalViolations: newTotalViolations,
          }
        );

        handleViolationAction("tab", newTotalViolations);

        if (
          !isShowEscapeWarningPopup &&
          fullscreenInitiatedRef.current &&
          !isExamLocked
        ) {
          setWasFullscreenExited(true);
          setIsShowEscapeWarningPopup(true);
        }
      } else {
        if (lastTabSwitchTime) {
          const durationSeconds = Math.floor(
            (Date.now() - lastTabSwitchTime) / 1000
          );
          saveAssessmentLogsFunc(
            "tab_return",
            `User returned after ${durationSeconds} seconds`,
            durationSeconds,
            {
              tabSwitchCount: tabSwitchCount,
              minimizeCount: minimizeCount,
              totalViolations: totalViolations,
            }
          );
          setLastTabSwitchTime(null);
        }
      }
    };

    const handleBlur = () => {
      if (isExamLocked || isViolationSubmitInProgress) return;

      setLastTabSwitchTime(Date.now());
      setLastActiveTabTitle(document.title);

      const newMinimizeCount = minimizeCount + 1;
      const newTotalViolations = totalViolations + 1;

      setMinimizeCount(newMinimizeCount);
      setTotalViolations(newTotalViolations);

      saveAssessmentLogsFunc(
        "window_blur",
        "User minimized window or switched application",
        0,
        {
          tabSwitchCount: tabSwitchCount,
          minimizeCount: newMinimizeCount,
          totalViolations: newTotalViolations,
        }
      );

      handleViolationAction("minimize", newTotalViolations);

      if (
        !isShowEscapeWarningPopup &&
        fullscreenInitiatedRef.current &&
        !isExamLocked
      ) {
        setWasFullscreenExited(true);
        setIsShowEscapeWarningPopup(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [
    isOpen,
    isAggereedGuideLines,
    isExamLocked,
    isShowEscapeWarningPopup,
    isViolationSubmitInProgress,
    lastTabSwitchTime,
    tabSwitchCount,
    minimizeCount,
    totalViolations,
  ]);

  const handleContinueExam = async () => {
    setIsShowEscapeWarningPopup(false);
    setWasFullscreenExited(false);
    setFullscreenRetryCount(0);
    const success = await enterFullScreen(false);

    if (success) {
      setTimeout(() => {
        if (examContainerRef.current) {
          examContainerRef.current.focus();
        }
      }, 100);
    } else {
      setTimeout(() => {
        if (!document.fullscreenElement && !isExamLocked) {
          setIsShowEscapeWarningPopup(true);
        }
      }, 500);
    }
  };

  const getConfigurationRules = async () => {
    try {
      const res = await getConfigureRules(token, assessmentId);
      if (res?.status && res?.data) {
        setConfigRules(res.data);
      }
    } catch (error) {
      console.log("Error fetching config rules:", error);
    }
  };

  const showTemporaryWarning = (message) => {
    if (violationWarningTimeout) {
      clearTimeout(violationWarningTimeout);
    }

    setProctorWarningMessage(message);
    setShowProctorWarning(true);

    const timeout = setTimeout(() => {
      setShowProctorWarning(false);
    }, 5000);

    setViolationWarningTimeout(timeout);
  };

  const handleViolationAction = (type, currentViolationCount) => {
    const penaltyConfig =
      type === "tab"
        ? configRules.tabs_switch_penalty
        : configRules.minimize_penalty;
    const maxAllowed =
      type === "tab"
        ? configRules.max_tab_switch_allowed
        : configRules.max_minimize_allowed;
    const rule = penaltyConfig.find(
      (r) => r.switch_no === currentViolationCount
    );
    if (!rule) {
      if (currentViolationCount > maxAllowed && !isViolationSubmitInProgress) {
        handleViolationSubmit(type, currentViolationCount);
      }
      return;
    }
    let message = "";
    switch (rule.action) {
      case "warning":
        message = `${
          type === "tab" ? "Tab switch" : "Window minimize"
        } detected.`;
        showTemporaryWarning(message);
        break;
      case "penalty":
        if (rule.seconds > 0) {
          setTimeRemaining((prev) => Math.max(0, prev - rule.seconds));
          message = `${rule.seconds} seconds penalty applied for ${
            type === "tab" ? "tab switch" : "minimize"
          }.`;
          showTemporaryWarning(message);
        }
        break;
      case "lock":
        setLockButtonEnabled(false);
        setLockSecondsRemaining(rule.seconds);
        setIsExamLocked(true);
        setLockMessage(
          `Exam locked for ${rule.seconds} seconds due to multiple violations. Timer will continue running.`
        );
        if (lockTimerRef.current) {
          clearTimeout(lockTimerRef.current);
        }
        if (lockCountdownRef.current) {
          clearInterval(lockCountdownRef.current);
        }
        let secondsLeft = rule.seconds;
        lockCountdownRef.current = setInterval(() => {
          secondsLeft -= 1;
          setLockSecondsRemaining(secondsLeft);
          if (secondsLeft <= 0) {
            clearInterval(lockCountdownRef.current);
            setLockButtonEnabled(true);
          }
        }, 1000);
        lockTimerRef.current = setTimeout(() => {
          clearInterval(lockCountdownRef.current);
          setLockButtonEnabled(true);
        }, rule.seconds * 1000);
        break;
      case "submit":
        if (
          !isSubmitting &&
          !isAutoSubmitting &&
          !isViolationSubmitInProgress
        ) {
          const message = `Maximum ${
            type === "tab" ? "tab switches" : "window minimizes"
          } (${currentViolationCount}) reached. Auto-submitting exam...`;
          showTemporaryWarning(message);
          setTimeout(() => {
            handleViolationSubmit(type, currentViolationCount);
          }, 2000);
        }
        break;
      default:
        break;
    }
  };

  const handleViolationSubmit = async (type, currentViolationCount) => {
    if (isViolationSubmitInProgress || isSubmitting || isAutoSubmitting) return;

    setIsViolationSubmitInProgress(true);

    const message = `Maximum ${
      type === "tab" ? "tab switches" : "window minimizes"
    } (${currentViolationCount}) reached. Auto-submitting exam...`;
    showTemporaryWarning(message);

    await saveAssessmentLogsFunc(
      type === "tab" ? "tab_switch_submit" : "minimize_submit",
      `Auto-submitting due to ${currentViolationCount} total violations`
    );

    setIsShowEscapeWarningPopup(false);
    setIsShowExamDetailsPopup(false);

    await submitExamFunc(true);

    setIsViolationSubmitInProgress(false);
  };

  const handleEscKey = async (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (isExamLocked || isShowEscapeWarningPopup || isViolationSubmitInProgress)
      return;

    setEscapeAttemptTime(Date.now());

    const newMinimizeCount = minimizeCount + 1;
    const newTotalViolations = totalViolations + 1;

    setMinimizeCount(newMinimizeCount);
    setTotalViolations(newTotalViolations);

    saveAssessmentLogsFunc("esc_pressed", "User pressed ESC key", 0, {
      tabSwitchCount: tabSwitchCount,
      minimizeCount: newMinimizeCount,
      totalViolations: newTotalViolations,
    });

    handleViolationAction("minimize", newTotalViolations);

    setIsShowEscapeWarningPopup(true);
    setWasFullscreenExited(true);
  };

  const isInstructionsEmpty = (instructions) => {
    if (!instructions) return true;
    const withoutTags = instructions.replace(/<[^>]*>/g, "");
    const withoutEntities = withoutTags.replace(/&[a-zA-Z0-9#]+;/g, "");
    const withoutWhitespace = withoutEntities.replace(/\s+/g, "");
    return withoutWhitespace === "";
  };

  const fetchAssessmentLogs = async () => {
    if (!token || !assessmentId) return;
    try {
      const res = await getAssessmentLogs(token, assessmentId);

      const assessmentDetails =
        res?.assessment_details || res?.data?.assessment_details || null;
      setPopupAssessmentDetails(assessmentDetails);

      const instructions =
        res?.assessment_details?.instructions ||
        res?.data?.assessment_details?.instructions ||
        "";
      const description =
        res?.assessment_details?.description ||
        res?.data?.assessment_details?.description ||
        "";

      const hasNonEmptyInstructions = !isInstructionsEmpty(instructions);
      setHasInstructions(hasNonEmptyInstructions);
      if (hasNonEmptyInstructions) {
        setInstructionsData({ instructions, description });
      }

      const logsArray = res?.data?.logs?.logs || [];
      const hasAgreedGuidelines = logsArray.length > 0;

      const isMcqSubmittedFromLogs = Array.isArray(logsArray)
        ? logsArray.some((log) => {
            if (!log) return false;
            if (log.isMcqSubmitted === true) return true;
            if (log?.details?.isMcqSubmitted === true) return true;
            if (log?.details?.is_mcq_submitted === true) return true;
            const type = (log.event_type || "").toLowerCase();
            return type === "mcq_submitted" || type === "mcq_time_over";
          })
        : false;

      const normalizedType = (
        assessmentDetails?.test_type ||
        res?.data?.assessment_details?.test_type ||
        ""
      ).toLowerCase();
      if (normalizedType === "hybrid") {
        setExamType("hybrid");

        const hasDescriptiveSection = Boolean(
          assessmentDetails?.descriptive_publish_type_online ||
            assessmentDetails?.descriptive_online_paper
        );

        const isHybridMcqPureOffline =
          !assessmentDetails?.mcq_publish_type_online &&
          !assessmentDetails?.mcq_online_paper;
        if (isMcqSubmittedFromLogs) {
          mcqSubmittedLoggedRef.current = true;
        }

        if (isMcqSubmittedFromLogs || isHybridMcqPureOffline) {
          setActiveExamView(hasDescriptiveSection ? "descriptive" : "mcq");
        } else {
          setActiveExamView("mcq");
        }
      }
      console.log(
        "hasNonEmptyInstructions",
        hasAgreedGuidelines,
        hasNonEmptyInstructions
      );

      if (hasAgreedGuidelines) {
        setIsShowGuideLinesPopup(false);
        setIsShowEnterFullscreenPopup(true);
      } else {
        if (hasNonEmptyInstructions) {
          setIsShowGuideLinesPopup(true);
          setIsShowEnterFullscreenPopup(false);
        } else {
          setIsShowGuideLinesPopup(false);
          setIsShowEnterFullscreenPopup(true);
        }
      }
    } catch (error) {
      console.log("Error fetching assessment logs:", error);
      setIsShowGuideLinesPopup(false);
      setIsShowEnterFullscreenPopup(true);
    }
  };

  const handleGuidelinesAgree = async () => {
    if (!hasAgreedGuidelinesRef.current) {
      hasAgreedGuidelinesRef.current = true;
      setIsShowGuideLinesPopup(false);
      setIsAggreedGuideLines(true);
      fullscreenInitiatedRef.current = true;

      await saveAssessmentLogsFunc(
        "guidelines_agreed",
        "User agreed to exam guidelines",
        0
      );

      await getConfigurationRules();
      await getStartAssessmentApiFunc();

      const fullscreenSuccess = await enterFullScreen();

      if (!fullscreenSuccess) {
        setIsShowEnterFullscreenPopup(true);
      }
    }
  };

  const handleEnterFullscreenAndStart = async () => {
    setIsShowEnterFullscreenPopup(false);
    setIsAggreedGuideLines(true);
    hasAgreedGuidelinesRef.current = true;
    fullscreenInitiatedRef.current = true;

    await getConfigurationRules();
    await getStartAssessmentApiFunc();

    await saveAssessmentLogsFunc(
      "exam_started",
      "User started the exam from fullscreen popup",
      0
    );

    const fullscreenSuccess = await enterFullScreen();

    if (!fullscreenSuccess) {
      setFullscreenError("Failed to enter fullscreen. Please try again.");
      setTimeout(() => {
        setIsShowEnterFullscreenPopup(true);
      }, 1000);
    }
  };

  const saveAssessmentLogsFunc = async (
    eventType,
    reason,
    durationSeconds = 0,
    explicitCounts = null,
    extraPayload = null
  ) => {
    if (!token || !assessmentId || isExamLocked) return;

    try {
      const details = {
        reason: reason,
        tab_title: document.title || window.location.href,
      };

      if (durationSeconds > 0) {
        details.duration_seconds = durationSeconds;
      }

      if (extraPayload && typeof extraPayload === "object") {
        const { isMcqSubmitted, ...rest } = extraPayload;
        Object.assign(details, rest);
      }

      const currentLog = {
        event_type: eventType,
        timestamp: new Date().toISOString(),
        details: details,
      };

      if (extraPayload?.isMcqSubmitted === true) {
        mcqSubmittedLoggedRef.current = true;
        try {
          if (mcqSubmittedStorageKey) {
            sessionStorage.setItem(mcqSubmittedStorageKey, "true");
          }
        } catch (e) {}
      }

      if (mcqSubmittedLoggedRef.current) {
        currentLog.isMcqSubmitted = true;
      }

      const payload = {
        assessment_id: assessmentId,
        log_data: currentLog,
      };

      await saveAssessmentLogs(token, payload);
    } catch (error) {
      console.log("Error saving assessment log:", error);
    }

    try {
      let userAction = "voluntary";
      if (eventType === "guidelines_agreed") {
        userAction = "agreed";
      } else if (
        eventType === "tab_switch" ||
        eventType === "window_blur" ||
        eventType === "fullscreen_exit_attempt"
      ) {
        userAction = "violation";
      } else if (eventType === "esc_pressed") {
        userAction = "attempted_exit";
      } else if (eventType === "exam_started") {
        userAction = "started";
      }

      let details = {
        reason: reason,
        tab_title: document.title || window.location.href,
      };

      if (durationSeconds > 0) {
        details.duration_seconds = durationSeconds;
      }

      if (eventType === "guidelines_agreed") {
        details.agreed_at = new Date().toISOString();
      }

      const currentTabSwitchCount =
        explicitCounts?.tabSwitchCount ?? tabSwitchCount;
      const currentMinimizeCount =
        explicitCounts?.minimizeCount ?? minimizeCount;
      const currentTotalViolations =
        explicitCounts?.totalViolations ?? totalViolations;

      if (eventType === "tab_switch") {
        details.switched_from = lastActiveTabTitle || document.title;
        details.switched_to = "another_tab_or_application";
        details.switch_count = currentTabSwitchCount;
      }

      if (
        eventType === "window_blur" ||
        eventType === "fullscreen_exit_attempt"
      ) {
        details.minimize_count = currentMinimizeCount;
      }

      const browserInfo = {
        user_agent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screen_resolution: `${window.screen.width}x${window.screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };

      const currentLog = {
        event_type:
          eventType === "window_blur"
            ? "minimize"
            : eventType === "fullscreen_exit_attempt"
            ? "minimize"
            : eventType,
        timestamp: new Date().toISOString(),
        details: details,
        user_action: userAction,
        agree: userAction === "agreed" ? true : false,
        browser_info: browserInfo,
      };

      const payload = {
        assessment_id: assessmentId,
        log_data: currentLog,
      };

      await saveAssessmentLogs(token, payload);
    } catch (error) {
      console.log("Error saving assessment log:", error);
    }
  };

  useEffect(() => {
    if (isOpen && assessmentId) {
      getConfigurationRules();
      fetchAssessmentLogs();
    }
    if (!isOpen) {
      hasAgreedGuidelinesRef.current = false;
      setIsExamLocked(false);
      setIsFullscreenActive(false);
      fullscreenInitiatedRef.current = false;
      setWasFullscreenExited(false);
      setIsViolationSubmitInProgress(false);
      setTabSwitchCount(0);
      setMinimizeCount(0);
      setTotalViolations(0);
      setNextActionIndex(0);
      setHasInstructions(false);
      setInstructionsData({ instructions: "", description: "" });
      setCurrentEndTime(null);
      setCurrentDuration(null);

      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
      }
      if (lockCountdownRef.current) {
        clearInterval(lockCountdownRef.current);
      }
      if (violationWarningTimeout) {
        clearTimeout(violationWarningTimeout);
      }
      if (fullscreenCheckIntervalRef.current) {
        clearInterval(fullscreenCheckIntervalRef.current);
        fullscreenCheckIntervalRef.current = null;
      }
      if (fullscreenRetryTimeoutRef.current) {
        clearTimeout(fullscreenRetryTimeoutRef.current);
        fullscreenRetryTimeoutRef.current = null;
      }
    }
  }, [isOpen, assessmentId]);

  useEffect(() => {
    if (!assessmentId || !mcqSubmittedStorageKey) return;
    try {
      const stored = sessionStorage.getItem(mcqSubmittedStorageKey);
      if (stored === "true") {
        mcqSubmittedLoggedRef.current = true;
      }
    } catch (e) {}
  }, [assessmentId]);

  useEffect(() => {
    if (questions.length && !initialProgressLoaded) {
      getAssessmentProgressFunc();
    }
  }, [questions.length]);

  useEffect(() => {
    setIsOpen(true);
  }, []);

  useEffect(() => {
    window.focus();

    let attempts = 0;
    const focusInterval = setInterval(() => {
      window.focus();
      if (examContainerRef.current) {
        examContainerRef.current.focus();
      }
      attempts++;
      if (attempts > 10) clearInterval(focusInterval);
    }, 100);

    return () => clearInterval(focusInterval);
  }, []);

  const handleKeyDown = (e) => {
    console.log("key", e.key);
    if (
      e.key === "F12" ||
      (e.ctrlKey &&
        e.shiftKey &&
        (e.key === "I" || e.key === "J" || e.key === "C")) ||
      (e.ctrlKey && e.key === "U") ||
      (e.metaKey && e.altKey && e.key === "I")
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
    if (isExamLocked || isViolationSubmitInProgress) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    if (e.key === "Escape" || e.key === "Esc" || e.keyCode === 27) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      handleEscKey(e);
      return false;
    }

    if (
      e.key === "PrintScreen" ||
      e.code === "PrintScreen" ||
      e.key === "Print" ||
      e.code === "Print" ||
      e.keyCode === 44
    ) {
      e.preventDefault();
      e.stopPropagation();
      try {
        navigator.clipboard.writeText("").catch(() => {});
      } catch (err) {}
      saveAssessmentLogsFunc(
        "screenshot_attempt",
        "User attempted to take a screenshot"
      );
      showTemporaryWarning("Screenshots are not allowed.");
      return false;
    }

    const prohibitedKeys = ["F11", "F12"];
    if (prohibitedKeys.includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      saveAssessmentLogsFunc(
        "prohibited_key",
        `User pressed prohibited key: ${e.key}`
      );
      return false;
    }

    if (
      (e.ctrlKey || e.metaKey) &&
      [
        "p",
        "P",
        "s",
        "S",
        "c",
        "C",
        "v",
        "V",
        "x",
        "X",
        "a",
        "A",
        "f",
        "F",
        "h",
        "H",
        "j",
        "J",
        "u",
        "U",
      ].includes(e.key)
    ) {
      e.preventDefault();
      e.stopPropagation();
      saveAssessmentLogsFunc(
        "keyboard_shortcut",
        `User attempted to use keyboard shortcut: Ctrl+${e.key}`
      );
      return false;
    }

    if (e.altKey || e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  useEffect(() => {
    if (
      !isOpen ||
      isExamLocked ||
      !isAggereedGuideLines ||
      isViolationSubmitInProgress
    )
      return;

    if (examContainerRef.current) {
      examContainerRef.current.focus();
    }

    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keydown", handleKeyDown, true);
    document.body.addEventListener("keydown", handleKeyDown, true);

    if (examContainerRef.current) {
      examContainerRef.current.addEventListener("keydown", handleKeyDown, true);
    }

    const focusInterval = setInterval(() => {
      if (
        examContainerRef.current &&
        document.hasFocus() &&
        !isExamLocked &&
        !isViolationSubmitInProgress
      ) {
        examContainerRef.current.focus();
      }
    }, 1000);

    const preventDefault = (e) => {
      if (isExamLocked || isViolationSubmitInProgress) return;
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    document.addEventListener("contextmenu", preventDefault);
    document.addEventListener("copy", preventDefault);
    document.addEventListener("paste", preventDefault);
    document.addEventListener("cut", preventDefault);
    document.addEventListener("dragstart", preventDefault);
    document.addEventListener("selectstart", preventDefault);

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
    document.body.style.userSelect = "none";

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keydown", handleKeyDown, true);
      document.body.removeEventListener("keydown", handleKeyDown, true);
      if (examContainerRef.current) {
        examContainerRef.current.removeEventListener(
          "keydown",
          handleKeyDown,
          true
        );
      }
      clearInterval(focusInterval);

      document.removeEventListener("contextmenu", preventDefault);
      document.removeEventListener("copy", preventDefault);
      document.removeEventListener("paste", preventDefault);
      document.removeEventListener("cut", preventDefault);
      document.removeEventListener("dragstart", preventDefault);
      document.removeEventListener("selectstart", preventDefault);

      safeExitFullscreen();

      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
      document.body.style.userSelect = "";
    };
  }, [
    isOpen,
    isExamLocked,
    isAggereedGuideLines,
    isShowEscapeWarningPopup,
    isViolationSubmitInProgress,
  ]);

  const getAssessmentProgressFunc = async () => {
    try {
      const res = await getAssessmentProgress(token, assessmentId);
      if (res?.status && res?.data && questions.length > 0) {
        const progressData = res.data;
        const questionNumberMap = {};
        questions.forEach((q, index) => {
          questionNumberMap[q.questionId] = index + 1;
        });
        const newAnswers = {};
        const newViewedQuestions = new Set();
        const newTryLaterQuestions = new Set();

        progressData.forEach((section) => {
          section.questions.forEach((questionProgress) => {
            const questionNumber =
              questionNumberMap[questionProgress.question_id];
            if (questionNumber) {
              if (
                questionProgress.status === "answered" ||
                !questionProgress.not_attempted
              ) {
                if (questionProgress.user_answer) {
                  const answerMap = { A: 0, B: 1, C: 2, D: 3 };
                  const answerIndex = answerMap[questionProgress.user_answer];
                  if (answerIndex !== undefined) {
                    newAnswers[questionNumber] = answerIndex;
                  }
                }
              }
              if (
                questionProgress.is_viewed ||
                questionProgress.status === "viewed" ||
                questionProgress.status === "answered" ||
                !questionProgress.not_attempted
              ) {
                newViewedQuestions.add(questionNumber);
              }
              if (
                questionProgress.is_try_later ||
                questionProgress.status === "try-later"
              ) {
                newTryLaterQuestions.add(questionNumber);
              }
            }
          });
        });
        setAnswers(newAnswers);
        setViewedQuestions(newViewedQuestions);
        setTryLaterQuestions(newTryLaterQuestions);
        setInitialProgressLoaded(true);
      }
    } catch (error) {
      console.log(error);
      setInitialProgressLoaded(true);
    }
  };

  const getCategoryName = (data) => {
    if (data && data.toLowerCase() === "internal") {
      return "Internal";
    } else if (data && data.toLowerCase() === "midterm") {
      return "Midterm";
    } else if (data && data.toLowerCase() === "final") {
      return "Final";
    } else {
      return "Viva";
    }
  };

  function formatToMonthYear(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);

    return date.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  const updateTimeRemainingFromEndTime = (endTime) => {
    if (!endTime) return;

    const now = new Date();
    const endDate = new Date(endTime.endsWith("Z") ? endTime : endTime + "Z");
    const newTimeRemaining = Math.max(0, Math.floor((endDate - now) / 1000));

    setTimeRemaining(newTimeRemaining);
  };

  const updateTimeRemainingFromStartAndDuration = (
    startTime,
    durationMinutes
  ) => {
    if (!startTime || durationMinutes === null || durationMinutes === undefined)
      return;
    const startDate = new Date(
      startTime.endsWith("Z") ? startTime : startTime + "Z"
    );
    const now = new Date();
    const elapsedSeconds = Math.floor((now - startDate) / 1000);
    const totalSeconds = Math.max(0, Number(durationMinutes) * 60);
    if (!Number.isFinite(totalSeconds)) return;
    setTimeRemaining(Math.max(0, totalSeconds - Math.max(0, elapsedSeconds)));
  };

  const addMinutesToIsoTime = (isoTime, minutesToAdd) => {
    if (!isoTime || minutesToAdd === null || minutesToAdd === undefined)
      return isoTime;
    const base = new Date(isoTime.endsWith("Z") ? isoTime : isoTime + "Z");
    if (Number.isNaN(base.getTime())) return isoTime;
    const mins = Number(minutesToAdd);
    if (!Number.isFinite(mins)) return isoTime;
    const next = new Date(base.getTime() + mins * 60 * 1000);
    return next.toISOString().replace(/\.000Z$/, "");
  };

  const subtractMinutesFromIsoTime = (isoTime, minutesToSubtract) => {
    if (
      !isoTime ||
      minutesToSubtract === null ||
      minutesToSubtract === undefined
    )
      return isoTime;
    const base = new Date(isoTime.endsWith("Z") ? isoTime : isoTime + "Z");
    if (Number.isNaN(base.getTime())) return isoTime;
    const mins = Number(minutesToSubtract);
    if (!Number.isFinite(mins)) return isoTime;
    const next = new Date(base.getTime() - mins * 60 * 1000);
    return next.toISOString().replace(/\.000Z$/, "");
  };

  const getEffectiveAssessmentStartTime = (details, fallbackStartTime) => {
    const candidate = details?.start_time || fallbackStartTime;
    if (candidate) return candidate;
    const end = details?.end_time;
    const durationMins = details?.duration;
    if (!end || durationMins === null || durationMins === undefined)
      return null;
    return subtractMinutesFromIsoTime(end, durationMins);
  };

  const getHybridPhaseStartTime = (details, view, fallbackStartTime) => {
    const baseStart = getEffectiveAssessmentStartTime(
      details,
      fallbackStartTime
    );
    if (!baseStart) return null;
    const normalizedView = (view || "").toLowerCase();
    if (normalizedView === "descriptive") {
      const mcqMins = details?.mcq_duration;
      return addMinutesToIsoTime(baseStart, mcqMins);
    }
    return baseStart;
  };

  const normalizePhaseDurationMinutes = (raw) => {
    if (raw === undefined || raw === null) return null;
    const mins = Number(raw);
    if (!Number.isFinite(mins) || mins <= 0) return null;
    return mins;
  };

  const getHybridPhaseDurationMinutes = (details, view) => {
    if (!details) return null;
    const normalizedView = (view || "").toLowerCase();
    if (normalizedView === "descriptive") {
      return normalizePhaseDurationMinutes(details?.descriptive_duration);
    }
    return normalizePhaseDurationMinutes(details?.mcq_duration);
  };

  const shouldUseHybridPhaseTimer = (typeRaw, phaseDurationMinutes) =>
    typeRaw === "hybrid" &&
    phaseDurationMinutes !== null &&
    !Number.isNaN(phaseDurationMinutes) &&
    phaseDurationMinutes > 0;

  const isHybridMcqPhaseExpired = (details) => {
    if (!details) return false;
    const start = getEffectiveAssessmentStartTime(details, null);
    const mcqMins = details?.mcq_duration;
    if (!start || mcqMins === null || mcqMins === undefined) return false;
    const startDate = new Date(start.endsWith("Z") ? start : start + "Z");
    const now = new Date();
    const totalSeconds = Number(mcqMins) * 60;
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return false;
    return now - startDate >= totalSeconds * 1000;
  };

  const applyAssessmentTimingFromDetails = (details) => {
    if (!details) return;

    const { start_time, end_time, duration } = details;
    setPopupAssessmentDetails((prev) => ({
      ...(prev || {}),
      ...details,
    }));

    const effectiveStartTime = getEffectiveAssessmentStartTime(
      details,
      start_time
    );
    if (end_time) setCurrentEndTime(end_time);
    if (effectiveStartTime) setCurrentStartTime(effectiveStartTime);

    const typeRaw = (details.test_type || examType || "").toLowerCase();
    const isHybridMcqPureOfflineForTimer =
      typeRaw === "hybrid" &&
      !details?.mcq_publish_type_online &&
      !details?.mcq_online_paper;

    const viewForTimer =
      typeRaw === "hybrid"
        ? isHybridMcqPureOfflineForTimer || mcqSubmittedLoggedRef.current
          ? "descriptive"
          : activeExamView === "descriptive"
            ? "descriptive"
            : "mcq"
        : typeRaw === "descriptive"
          ? "descriptive"
          : "mcq";

    const phaseDuration =
      typeRaw === "hybrid"
        ? getHybridPhaseDurationMinutes(details, viewForTimer)
        : null;
    const durationToUse =
      shouldUseHybridPhaseTimer(typeRaw, phaseDuration) ? phaseDuration : duration;

    if (shouldUseHybridPhaseTimer(typeRaw, phaseDuration)) {
      const phaseStart = getHybridPhaseStartTime(
        details,
        viewForTimer,
        effectiveStartTime
      );
      updateTimeRemainingFromStartAndDuration(
        phaseStart || effectiveStartTime,
        phaseDuration
      );
    } else if (end_time) {
      updateTimeRemainingFromEndTime(end_time);
    } else if (duration && effectiveStartTime) {
      updateTimeRemainingFromStartAndDuration(
        effectiveStartTime,
        Number(duration)
      );
    }

    if (durationToUse !== null && durationToUse !== undefined) {
      setCurrentDuration(durationToUse);
      setTotalDuration(formatDuration(durationToUse));
    }
    if (details.total_marks != null && details.total_marks !== undefined) {
      setTotalMarks(details.total_marks);
    }
  };

  const syncAssessmentTimingFromServer = async () => {
    if (!token || !assessmentId) return;
    try {
      const res = await getAssessmentTiming(token, assessmentId);
      if (res?.status && res?.data) {
        applyAssessmentTimingFromDetails(res.data);
      }
    } catch (error) {
      console.log("Assessment timing sync failed:", error);
    }
  };

  const logMcqSubmittedOnce = async (eventType, reason) => {
    if (mcqSubmittedLoggedRef.current) return;
    mcqSubmittedLoggedRef.current = true;
    try {
      if (mcqSubmittedStorageKey) {
        sessionStorage.setItem(mcqSubmittedStorageKey, "true");
      }
    } catch (e) {}
    await saveAssessmentLogsFunc(eventType, reason, 0, null, {
      isMcqSubmitted: true,
    });
  };

  const formatDuration = (totalMinutes) => {
    if (!totalMinutes && totalMinutes !== 0) return "";
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    let result = "";
    if (hours > 0) result += hours === 1 ? "1 Hr" : `${hours} Hrs`;
    if (minutes > 0) {
      if (result) result += " ";
      result += minutes === 1 ? "1 Min" : `${minutes} Mins`;
    }
    return result || "0 Min";
  };

  const getStartAssessmentApiFunc = async () => {
    try {
      const res = await getStartAssessment(token, assessmentId);

      if (res?.data?.current_logs) {
        const previousTabSwitches = res.data.current_logs.tab_switches || 0;
        const previousMinimizes = res.data.current_logs.minimizes || 0;
        const previousTotalViolations = previousTabSwitches + previousMinimizes;

        setTabSwitchCount(previousTabSwitches);
        setMinimizeCount(previousMinimizes);
        setTotalViolations(previousTotalViolations);
      }

      const questionsData = [];
      const descriptiveSectionsData = [];
      let globalId = 1;

      const assessmentResponse = res?.data?.assessment_details;
      const assessmentUserResponse = res?.data?.user_details;
      if (assessmentResponse) {
        const typeRaw = (assessmentResponse?.test_type || "").toLowerCase();
        setExamType(typeRaw);
        setPopupAssessmentDetails(assessmentResponse);
        setAssessmentDatas((prev) => ({
          ...prev,
          monthYear: formatToMonthYear(assessmentResponse.month_year),
          category: getCategoryName(assessmentResponse.category),
          test_type:
            assessmentResponse?.test_type?.toLowerCase() === "mcq"
              ? "MCQ"
              : assessmentResponse?.test_type?.toLowerCase() === "descriptive"
              ? "Descriptive"
              : "Hybrid",
          exam_name: assessmentResponse.name,
        }));
      }

      if (assessmentUserResponse) {
        setAssessmentDatas((prev) => ({
          ...prev,
          studentName: assessmentUserResponse.name,
          studentId: assessmentUserResponse.user_id,
          course: assessmentUserResponse.course,
          year: assessmentUserResponse.year,
        }));
      }

      if (res?.data?.assessment_details?.section_data) {
        const { start_time, end_time, duration, total_marks } =
          res.data.assessment_details;

        const effectiveStartTime = getEffectiveAssessmentStartTime(
          res?.data?.assessment_details,
          start_time
        );

        setCurrentEndTime(end_time);
        setCurrentStartTime(effectiveStartTime);

        const typeRaw = (
          res?.data?.assessment_details?.test_type || ""
        ).toLowerCase();

        const isHybridMcqPureOfflineForTimer =
          typeRaw === "hybrid" &&
          !res?.data?.assessment_details?.mcq_publish_type_online &&
          !res?.data?.assessment_details?.mcq_online_paper;

        const viewForTimer =
          typeRaw === "hybrid"
            ? isHybridMcqPureOfflineForTimer || mcqSubmittedLoggedRef.current
              ? "descriptive"
              : "mcq"
            : activeExamView;

        const phaseDuration =
          typeRaw === "hybrid"
            ? getHybridPhaseDurationMinutes(
                res?.data?.assessment_details,
                viewForTimer
              )
            : null;
        const durationToUse = shouldUseHybridPhaseTimer(typeRaw, phaseDuration)
          ? phaseDuration
          : duration;

        if (shouldUseHybridPhaseTimer(typeRaw, phaseDuration)) {
          const phaseStart = getHybridPhaseStartTime(
            res?.data?.assessment_details,
            viewForTimer,
            effectiveStartTime
          );
          updateTimeRemainingFromStartAndDuration(
            phaseStart || effectiveStartTime,
            phaseDuration
          );
        } else if (end_time) {
          updateTimeRemainingFromEndTime(end_time);
        } else if (duration && effectiveStartTime) {
          updateTimeRemainingFromStartAndDuration(
            effectiveStartTime,
            Number(duration)
          );
        }

        setCurrentDuration(durationToUse);
        setTotalDuration(formatDuration(durationToUse));
        setTotalMarks(total_marks);

        const sections = res.data.assessment_details.section_data;
        sections.forEach((section, sectionIndex) => {
          const sectionTitle = section.section_name || "Untitled Section";
          const sectionQuestions =
            section.questions && Array.isArray(section.questions)
              ? section.questions
              : [];

          const descriptiveQuestions = [];

          sectionQuestions.forEach((questionItem, questionIndex) => {
            const questionData = questionItem.question_id;
            const questionType = (
              questionData?.question_type || ""
            ).toLowerCase();

            if (questionData && questionType === "mcq") {
              const optionsObj = questionData.options || {};
              const optionsArray = [];
              const optionKeys = ["A", "B", "C", "D"];
              optionKeys.forEach((key) => {
                if (optionsObj[key] && optionsObj[key].trim() !== "") {
                  optionsArray.push(optionsObj[key]);
                }
              });
              if (optionsArray.length === 4) {
                const answerMap = { A: 0, B: 1, C: 2, D: 3 };
                const correctAnswerIndex = answerMap[questionData.answer] ?? 0;
                questionsData.push({
                  id: globalId++,
                  questionId: questionData.id,
                  question: questionData.question || "Question not available",
                  options: optionsArray,
                  correctAnswer: correctAnswerIndex,
                  sectionTitle: sectionTitle,
                });
              }
            }

            if (questionData && questionType === "descriptive") {
              const rawSubQuestions =
                questionData?.sub_questions &&
                Array.isArray(questionData.sub_questions)
                  ? questionData.sub_questions
                  : [];

              const subQuestions = rawSubQuestions
                .map((sub, subIndex) => {
                  const subQData = sub?.question_data || sub?.question || {};
                  const subMarks =
                    subQData?.mark ?? subQData?.marks ?? sub?.marks ?? 0;
                  return {
                    id: subQData?.id,
                    question:
                      subQData?.question ||
                      subQData?.text ||
                      "Question not available",
                    marks: subMarks,
                    sequence: sub?.sequence ?? subIndex,
                  };
                })
                .filter((s) => s.id);

              descriptiveQuestions.push({
                id: questionData.id,
                question: questionData.question || "Question not available",
                marks:
                  questionItem?.marks ??
                  questionData?.mark ??
                  questionData?.marks ??
                  0,
                sequence: questionItem?.sequence ?? questionIndex,
                subQuestions: subQuestions,
              });
            }
          });

          if (descriptiveQuestions.length > 0) {
            descriptiveSectionsData.push({
              id: `${sectionIndex}-${sectionTitle}`,
              section_name: sectionTitle,
              total_marks:
                section?.total_marks ??
                descriptiveQuestions.reduce(
                  (sum, q) => sum + (q.marks || 0),
                  0
                ),
              questions: descriptiveQuestions,
            });
          }
        });
      }
      setQuestions(questionsData);
      setDescriptiveSections(descriptiveSectionsData);

      const maybeDetails = res?.data?.assessment_details;
      const normalizedType = (maybeDetails?.test_type || "").toLowerCase();

      const isHybridMcqPureOffline =
        normalizedType === "hybrid" &&
        !maybeDetails?.mcq_publish_type_online &&
        !maybeDetails?.mcq_online_paper;

      const hasHybridDescriptiveSection =
        normalizedType === "hybrid" &&
        Boolean(
          maybeDetails?.descriptive_publish_type_online ||
            maybeDetails?.descriptive_online_paper
        );

      let nextView = "mcq";
      if (normalizedType === "descriptive") {
        nextView = "descriptive";
      } else if (normalizedType === "hybrid") {
        if (isHybridMcqPureOffline) {
          nextView = hasHybridDescriptiveSection ? "descriptive" : "mcq";
        } else if (mcqSubmittedLoggedRef.current) {
          nextView = hasHybridDescriptiveSection ? "descriptive" : "mcq";
        } else {
          nextView = questionsData.length > 0 ? "mcq" : "descriptive";
        }

        if (
          nextView === "mcq" &&
          hasHybridDescriptiveSection &&
          isHybridMcqPhaseExpired(maybeDetails)
        ) {
          nextView = "descriptive";
          await logMcqSubmittedOnce(
            "mcq_time_over",
            "MCQ time completed (auto-detected on resume)"
          );

          if (questionsData.length > 0) {
            await submitHybridMcqProgressAndContinue(true);
          }
        }
      }

      setActiveExamView(nextView);
    } catch (error) {
      setQuestions([]);
      setDescriptiveSections([]);
    }
  };

  useEffect(() => {
    if (examType !== "hybrid" || !popupAssessmentDetails) return;
    const phaseDuration = getHybridPhaseDurationMinutes(
      popupAssessmentDetails,
      activeExamView
    );
    if (phaseDuration === null || Number.isNaN(phaseDuration) || phaseDuration <= 0) {
      return;
    }

    if (currentDuration !== phaseDuration) {
      setCurrentDuration(phaseDuration);
      setTotalDuration(formatDuration(phaseDuration));
    }

    if (currentStartTime) {
      const phaseStart = getHybridPhaseStartTime(
        popupAssessmentDetails,
        activeExamView,
        currentStartTime
      );
      updateTimeRemainingFromStartAndDuration(
        phaseStart || currentStartTime,
        phaseDuration
      );
    }
  }, [examType, activeExamView, popupAssessmentDetails]);

  const handleTimeoverPopupClose = () => {
    setIsShowTimeoverPopup(false);

    const hasDescriptiveSection = Boolean(
      popupAssessmentDetails?.descriptive_publish_type_online ||
        popupAssessmentDetails?.descriptive_online_paper
    );

    if (
      examType === "hybrid" &&
      activeExamView === "mcq" &&
      hasDescriptiveSection
    ) {
      hybridMcqTimeoverPendingRef.current = false;
      setIsAutoSubmitting(false);
      setActiveExamView("descriptive");

      if (popupAssessmentDetails && currentStartTime) {
        const descriptiveDuration = getHybridPhaseDurationMinutes(
          popupAssessmentDetails,
          "descriptive"
        );
        const descriptiveStart = getHybridPhaseStartTime(
          popupAssessmentDetails,
          "descriptive",
          currentStartTime
        );
        if (
          descriptiveDuration !== null &&
          descriptiveDuration > 0 &&
          descriptiveStart
        ) {
          setCurrentDuration(descriptiveDuration);
          setTotalDuration(formatDuration(descriptiveDuration));
          updateTimeRemainingFromStartAndDuration(
            descriptiveStart,
            descriptiveDuration
          );
        }
      }
      return;
    }

    if (finalTimeoverPendingRef.current) {
      finalTimeoverPendingRef.current = false;

      submissionInProgressRef.current = true;
      setIsAutoSubmitting(true);

      localStorage.setItem(
        "assessmentCompleted",
        JSON.stringify({
          assessmentId: assessmentId,
          timestamp: Date.now(),
        })
      );

      Promise.resolve()
        .then(() => submitExamFunc())
        .finally(() => {
          submissionInProgressRef.current = false;
        });
    }
  };

  useEffect(() => {
    if (questions.length > 0 && !isExamLocked && !isViolationSubmitInProgress) {
      if (questionStartTime !== null) {
        const previousQuestionId = currentQuestion;
        const timeSpentOnPrevious = Math.floor(
          (Date.now() - questionStartTime) / 1000
        );
        setQuestionTimeSpent((prev) => ({
          ...prev,
          [previousQuestionId]:
            (prev[previousQuestionId] || 0) + timeSpentOnPrevious,
        }));
      }
      setQuestionStartTime(Date.now());
    }
  }, [
    currentQuestion,
    questions.length,
    isExamLocked,
    isViolationSubmitInProgress,
  ]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "assessmentCompleted" && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          if (data.assessmentId === assessmentId) {
            window.location.reload();
          }
        } catch (error) {
          console.log("Error parsing storage data:", error);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [assessmentId]);

  useEffect(() => {
    if (isExamLocked || isViolationSubmitInProgress) return;
    const currentQuestionId = currentQuestion + 1;
    setViewedQuestions((prev) => {
      const newSet = new Set(prev);
      newSet.add(currentQuestionId);
      return newSet;
    });
  }, [currentQuestion, isExamLocked, isViolationSubmitInProgress]);

  useEffect(() => {
    if (
      !isOpen ||
      timeRemaining <= 0 ||
      isShowTimeoverPopup ||
      isAutoSubmitting ||
      isViolationSubmitInProgress ||
      isSubmitting ||
      isExamLocked
    )
      return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          if (
            !isAutoSubmitting &&
            !isSubmitting &&
            !isViolationSubmitInProgress
          ) {
            setTimeout(() => {
              handleTimeOverSubmit();
            }, 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen, timeRemaining]);

  useEffect(() => {
    if (
      !isOpen ||
      !isAggereedGuideLines ||
      isExamLocked ||
      isSubmitting ||
      isAutoSubmitting ||
      isViolationSubmitInProgress ||
      isShowTimeoverPopup
    ) {
      return;
    }

    syncAssessmentTimingFromServer();
    const timingSyncInterval = setInterval(syncAssessmentTimingFromServer, 15000);
    return () => clearInterval(timingSyncInterval);
  }, [
    isOpen,
    isAggereedGuideLines,
    isExamLocked,
    isSubmitting,
    isAutoSubmitting,
    isViolationSubmitInProgress,
    isShowTimeoverPopup,
    assessmentId,
    token,
    activeExamView,
    examType,
  ]);

  useEffect(() => {
    const releaseWakeLock = async () => {
      try {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
      } catch (e) {
        wakeLockRef.current = null;
      }
    };

    const requestWakeLock = async () => {
      if (typeof navigator === "undefined") return;
      if (
        !navigator.wakeLock ||
        typeof navigator.wakeLock.request !== "function"
      )
        return;
      try {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        if (wakeLockRef.current) {
          wakeLockRef.current.addEventListener("release", () => {
            wakeLockRef.current = null;
          });
        }
      } catch (e) {
        wakeLockRef.current = null;
      }
    };

    const handleVisibilityChange = async () => {
      if (!isOpen) return;
      if (document.visibilityState === "visible" && !wakeLockRef.current) {
        await requestWakeLock();
      }
    };

    if (!isOpen) {
      releaseWakeLock();
      return;
    }

    requestWakeLock();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      releaseWakeLock();
    };
  }, [isOpen]);

  const handleTimeOverSubmit = async () => {
    if (
      isSubmitting ||
      isAutoSubmitting ||
      isExamLocked ||
      isViolationSubmitInProgress ||
      submissionInProgressRef.current
    )
      return;

    const hasDescriptiveSection = Boolean(
      popupAssessmentDetails?.descriptive_publish_type_online ||
        popupAssessmentDetails?.descriptive_online_paper
    );

    if (
      examType === "hybrid" &&
      activeExamView === "mcq" &&
      hasDescriptiveSection
    ) {
      submissionInProgressRef.current = true;
      try {
        hybridMcqTimeoverPendingRef.current = true;
        await logMcqSubmittedOnce("mcq_time_over", "MCQ time completed");
        await submitHybridMcqProgressAndContinue(true);
        setIsShowTimeoverPopup(true);
      } finally {
        submissionInProgressRef.current = false;
      }
      return;
    }

    if (
      examType === "hybrid" &&
      activeExamView === "mcq" &&
      !hasDescriptiveSection
    ) {
      submissionInProgressRef.current = true;
      try {
        await logMcqSubmittedOnce("mcq_time_over", "MCQ time completed");
        await submitHybridMcqProgressAndContinue(true);
        finalTimeoverPendingRef.current = true;
        setIsShowTimeoverPopup(true);
      } finally {
        submissionInProgressRef.current = false;
      }
      return;
    }

    finalTimeoverPendingRef.current = true;
    setIsShowTimeoverPopup(true);
  };

  const submitExamFunc = async (isViolationSubmit = false) => {
    if (isSubmitting || isAutoSubmitting || isExamLocked) return;

    setIsSubmitting(true);

    const answerMap = { 0: "A", 1: "B", 2: "C", 3: "D" };
    const sectionsMap = new Map();
    let totalQuestions = 0;
    let totalMaxMarks = 0;
    let mcqAttempted = 0;
    let totalObtainedMarks = 0;
    let mcqMarks = 0;

    questions.forEach((question, index) => {
      const sectionName = question.sectionTitle;
      const questionNumber = index + 1;
      const questionId =
        question.questionId?.toString() || question.id.toString();
      const userAnswer = answers[questionNumber];
      const timeSpent = questionTimeSpent[index] || 0;
      const isAttempted = userAnswer !== undefined;
      const isTryLater = tryLaterQuestions.has(questionNumber);
      const isViewed = viewedQuestions.has(questionNumber);

      totalQuestions++;
      totalMaxMarks += 1;
      if (isAttempted) {
        mcqAttempted++;
      }

      const obtainedMarks =
        isAttempted && userAnswer === question.correctAnswer ? 1 : 0;
      totalObtainedMarks += obtainedMarks;
      mcqMarks = totalObtainedMarks;

      let status = "not-viewed";
      if (isAttempted) status = "answered";
      else if (isTryLater) status = "try-later";
      else if (isViewed) status = "viewed";

      const questionObj = {
        question_id: questionId,
        max_marks: 1,
        obtained_marks: obtainedMarks,
        not_attempted: !isAttempted,
        sub_questions: [],
        status: status,
        user_answer: isAttempted ? answerMap[userAnswer] : "",
        is_try_later: isTryLater,
        is_viewed: isViewed,
        question_number: questionNumber,
        time_spent: timeSpent,
      };

      if (!sectionsMap.has(sectionName)) {
        sectionsMap.set(sectionName, {
          section_name: sectionName,
          total_marks: 0,
          obtained_marks: 0,
          questions: [],
        });
      }

      const section = sectionsMap.get(sectionName);
      section.questions.push(questionObj);
      section.total_marks += 1;
      section.obtained_marks += obtainedMarks;
    });

    if (
      descriptiveSections &&
      Array.isArray(descriptiveSections) &&
      descriptiveSections.length > 0
    ) {
      descriptiveSections.forEach((section) => {
        const sectionName = section.section_name || "Untitled Section";

        if (!sectionsMap.has(sectionName)) {
          sectionsMap.set(sectionName, {
            section_name: sectionName,
            total_marks: 0,
            obtained_marks: 0,
            questions: [],
          });
        }

        const sec = sectionsMap.get(sectionName);
        const sortedQuestions = (section.questions || [])
          .slice()
          .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

        sortedQuestions.forEach((q, idx) => {
          const maxMarks = Number(q.marks || 0);
          totalQuestions++;
          totalMaxMarks += maxMarks;

          const subQuestions =
            q.subQuestions && Array.isArray(q.subQuestions)
              ? q.subQuestions
              : [];

          const questionObj = {
            question_id: q.id?.toString(),
            max_marks: maxMarks,
            obtained_marks: 0,
            not_attempted: true,
            sub_questions: subQuestions
              .slice()
              .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
              .map((sub, subIdx) => ({
                question_id: sub.id?.toString(),
                max_marks: Number(sub.marks || 0),
                obtained_marks: 0,
                not_attempted: true,
                sub_questions: [],
                status: "not-viewed",
                user_answer: "",
                is_try_later: false,
                is_viewed: false,
                question_number: subIdx + 1,
                time_spent: 0,
              })),
            status: "not-viewed",
            user_answer: "",
            is_try_later: false,
            is_viewed: false,
            question_number: idx + 1,
            time_spent: 0,
          };

          sec.questions.push(questionObj);
          sec.total_marks += maxMarks;
        });
      });
    }

    const notAttempted = totalQuestions - mcqAttempted;
    const percentage =
      totalMaxMarks > 0
        ? Number(((totalObtainedMarks / totalMaxMarks) * 100).toFixed(2))
        : 0;

    try {
      const res = await submitExamApi(token, {
        assessment_id: assessmentId,
        responses: Array.from(sectionsMap.values()),
        marks: totalObtainedMarks,
        max_marks: totalMaxMarks,
        mcq_attempted: mcqAttempted,
        mcq_marks: totalObtainedMarks,
        not_attempted: notAttempted,
        total_attempted: mcqAttempted,
        percentage: percentage,
      });

      if (res) {
        localStorage.setItem(
          "assessmentCompleted",
          JSON.stringify({
            assessmentId: assessmentId,
            timestamp: Date.now(),
          })
        );

        setTimeout(() => {
          localStorage.removeItem("assessmentCompleted");
        }, 3000);

        setIsShowSubmitConfirmationPopup(false);
        setIsShowEscapeWarningPopup(false);
        setIsShowExamDetailsPopup(false);

        setCommonSuccessPopup(true);

        setTimeout(() => {
          safeExitFullscreen();
          onClose();
          window.close();
        }, 2000);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsSubmitting(false);
      setIsAutoSubmitting(false);
    }
  };

  const saveProgress = async (updatedAnswers) => {
    if (!questions.length || isExamLocked || isViolationSubmitInProgress)
      return;

    try {
      const answerMap = { 0: "A", 1: "B", 2: "C", 3: "D" };
      const sectionsMap = new Map();

      questions.forEach((question, index) => {
        const sectionName = question.sectionTitle;
        const questionNumber = index + 1;
        const questionId =
          question.questionId?.toString() || question.id.toString();
        const userAnswer = updatedAnswers[questionNumber];
        const isAttempted = userAnswer !== undefined;
        const isTryLater = tryLaterQuestions.has(questionNumber);
        const isViewed = viewedQuestions.has(questionNumber);

        let status = "not-viewed";
        if (isAttempted) status = "answered";
        else if (isTryLater) status = "try-later";
        else if (isViewed) status = "viewed";

        const obtainedMarks =
          isAttempted && userAnswer === question.correctAnswer ? 1 : 0;

        const questionObj = {
          question_id: questionId,
          max_marks: 1,
          obtained_marks: obtainedMarks,
          not_attempted: !isAttempted,
          sub_questions: [],
          status: status,
          user_answer: isAttempted ? answerMap[userAnswer] : "",
          is_try_later: isTryLater,
          is_viewed: isViewed,
          question_number: questionNumber,
        };

        if (!sectionsMap.has(sectionName)) {
          sectionsMap.set(sectionName, {
            section_name: sectionName,
            total_marks: 0,
            obtained_marks: 0,
            questions: [],
          });
        }

        const section = sectionsMap.get(sectionName);
        section.questions.push(questionObj);
        section.total_marks += 1;
        section.obtained_marks += obtainedMarks;
      });

      const response = await submitAssessmentProgress(token, {
        assessment_id: assessmentId,
        progress_data: Array.from(sectionsMap.values()),
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.end_time || data?.duration != null || data?.mcq_duration != null) {
          applyAssessmentTimingFromDetails(data);
        }
      }
    } catch (error) {
      console.log("Error saving progress:", error);
    }
  };

  const handleAnswerSelect = async (questionId, optionIndex) => {
    if (isExamLocked || isViolationSubmitInProgress) return;

    const updatedAnswers = { ...answers, [questionId]: optionIndex };
    setAnswers(updatedAnswers);
    await saveProgress(updatedAnswers);
  };

  const handleTryLater = () => {
    if (isExamLocked || isViolationSubmitInProgress) return;
    const currentQuestionId = currentQuestion + 1;
    setTryLaterQuestions((prev) => {
      const newSet = new Set(prev);
      newSet.add(currentQuestionId);
      return newSet;
    });
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handleClearQuestion = async () => {
    if (isExamLocked || isViolationSubmitInProgress) return;

    const currentQuestionId = currentQuestion + 1;

    const updatedAnswers = { ...answers };
    delete updatedAnswers[currentQuestionId];

    const updatedTryLater = new Set(tryLaterQuestions);
    updatedTryLater.delete(currentQuestionId);

    setAnswers(updatedAnswers);
    setTryLaterQuestions(updatedTryLater);

    await saveProgress(updatedAnswers);
  };

  const getRemainingSeconds = (startTime, endTime) => {
    if (!startTime || !endTime) return 0;
    const now = new Date();
    const endDate = new Date(endTime.endsWith("Z") ? endTime : endTime + "Z");
    return Math.max(0, Math.floor((endDate - now) / 1000));
  };

  const formatTime = (seconds) => {
    if (!seconds && seconds !== 0)
      return { hours: "00", minutes: "00", seconds: "00" };
    return {
      hours: Math.floor(seconds / 3600)
        .toString()
        .padStart(2, "0"),
      minutes: Math.floor((seconds % 3600) / 60)
        .toString()
        .padStart(2, "0"),
      seconds: (seconds % 60).toString().padStart(2, "0"),
    };
  };

  const getQuestionStatus = (index) => {
    const questionId = index + 1;
    if (answers[questionId] !== undefined) return "answered";
    if (tryLaterQuestions.has(questionId)) return "try-later";
    if (viewedQuestions.has(questionId)) return "viewed";
    return "not-viewed";
  };

  const hasAnyAnswer = Object.keys(answers).length > 0;

  const lockOverlayStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 999999,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    textAlign: "center",
    pointerEvents: "all",
  };

  const lockContentStyles = {
    backgroundColor: "#ffffff",
    padding: "30px",
    borderRadius: "8px",
    maxWidth: "400px",
    width: "90%",
    color: "#333",
  };

  const continueButtonStyles = {
    backgroundColor: lockButtonEnabled ? "#4CAF50" : "#cccccc",
    color: "white",
    border: "none",
    padding: "12px 30px",
    borderRadius: "5px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: lockButtonEnabled ? "pointer" : "not-allowed",
    marginTop: "20px",
    transition: "background-color 0.3s",
  };

  if (!isOpen) return null;

  const displayedMarks =
    (activeExamView === "descriptive"
      ? popupAssessmentDetails?.descriptive_marks
      : popupAssessmentDetails?.mcq_marks) ?? totalMarks;

  return (
    <div
      ref={examContainerRef}
      className="exam-popup-overlay"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: "#fff",
        pointerEvents:
          isExamLocked || isViolationSubmitInProgress ? "none" : "auto",
        opacity: 1,
        outline: "none",
      }}>
      {fullscreenError && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#ff9800",
            color: "white",
            padding: "10px 20px",
            borderRadius: "5px",
            zIndex: 10003,
          }}>
          {fullscreenError}
        </div>
      )}

      {showProctorWarning &&
        !isAutoSubmitting &&
        !isViolationSubmitInProgress && (
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "#f44336",
              color: "white",
              padding: "20px 40px",
              borderRadius: "8px",
              zIndex: 1000000,
              boxShadow: "0 8px 16px rgba(0,0,0,0.3)",
              animation: "pulseWarning 0.5s ease-in-out",
              fontSize: "18px",
              fontWeight: "bold",
              textAlign: "center",
              maxWidth: "500px",
              width: "90%",
              border: "2px solid white",
              pointerEvents: "none",
            }}>
            <strong>Warning:</strong> {proctorWarningMessage}
          </div>
        )}

      {isExamLocked && (
        <div style={lockOverlayStyles}>
          <div style={lockContentStyles}>
            <h2 style={{ marginBottom: "15px", color: "#d32f2f" }}>
              🔒 Exam Locked
            </h2>
            <p style={{ fontSize: "16px", marginBottom: "10px" }}>
              {lockMessage}
            </p>
            {!lockButtonEnabled && lockSecondsRemaining > 0 && (
              <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
                Time remaining: {lockSecondsRemaining} seconds
              </p>
            )}
            <button
              onClick={handleContinueFromLock}
              disabled={!lockButtonEnabled}
              style={continueButtonStyles}>
              {lockButtonEnabled ? "Continue Exam" : "Please wait..."}
            </button>
          </div>
        </div>
      )}

      <div
        className="exam-popup-container"
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          filter: isExamLocked ? "blur(2px)" : "none",
          transition: "filter 0.3s ease",
          pointerEvents:
            isExamLocked || isViolationSubmitInProgress ? "none" : "auto",
        }}>
        <div className="exam-header">
          <div className="exam-title">
            <h1>{assessmentDatas.exam_name}</h1>
            {assessmentDatas.monthYear && (
              <h2>
                {assessmentDatas.monthYear} | {assessmentDatas.category} |{" "}
                {assessmentDatas.test_type}
              </h2>
            )}
          </div>
          <div className="duration-cards-wrapper">
            <div className="duartion-card">
              <div className="duration-text">Duration : {totalDuration}</div>
            </div>
            <div className="marks-card">
              <div className="marks-text">{displayedMarks} Marks</div>
            </div>
          </div>
        </div>

        <div
          className="exam-content-wrapper"
          style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          <div
            className="question-section-main"
            style={{ flex: 1, overflow: "auto" }}>
            <div className="question-section-main-wrapper">
              {activeExamView === "descriptive" &&
              (examType !== "hybrid" ||
                Boolean(
                  popupAssessmentDetails?.descriptive_publish_type_online ||
                    popupAssessmentDetails?.descriptive_online_paper
                )) ? (
                <div
                  className={`${
                    activeExamView === "descriptive"
                      ? "descriptive-section-main-wrapper"
                      : ""
                  }`}>
                  {descriptiveSections.map((section, sectionIdx) => (
                    <div
                      className={`${
                        descriptiveSections.length
                          ? "descriptive-section-sub-wrapper"
                          : ""
                      }`}
                      key={section.id}>
                      <div className="descriptive-section-header">
                        <div className="descriptive-section-title">
                          {sectionIdx + 1}. {section.section_name}
                        </div>
                        <div className="descriptive-section-total">
                          Section Total = {section.total_marks} Marks
                        </div>
                      </div>

                      <div className="descriptive-section-questions">
                        {section.questions
                          .slice()
                          .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
                          .map((q, idx) => (
                            <div
                              key={q.id}
                              className="descriptive-question-wrapper">
                              <div className="descriptive-question-header">
                                <div className="descriptive-question-text">
                                  {idx + 1}. {q.question}
                                </div>
                                <div className="descriptive-max-mark">
                                  Max Mark : {q.marks}
                                </div>
                              </div>

                              {q.subQuestions && q.subQuestions.length > 0 && (
                                <div className="descriptive-subquestions">
                                  {q.subQuestions
                                    .slice()
                                    .sort(
                                      (a, b) =>
                                        (a.sequence ?? 0) - (b.sequence ?? 0)
                                    )
                                    .map((sub, subIndex) => {
                                      const label = String.fromCharCode(
                                        97 + subIndex
                                      );
                                      return (
                                        <div
                                          key={sub.id}
                                          className="descriptive-subquestion-row">
                                          <div className="descriptive-subquestion-left">
                                            <div className="descriptive-subquestion-label">
                                              {label}.
                                            </div>
                                            <div className="descriptive-subquestion-text">
                                              {sub.question}
                                            </div>
                                          </div>
                                          <div className="descriptive-subquestion-mark">
                                            {sub.marks}{" "}
                                            {sub.marks > 1 ? "Marks" : "Mark"}
                                          </div>
                                        </div>
                                      );
                                    })}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="section-title">
                    <h3>{questions[currentQuestion]?.sectionTitle}</h3>
                  </div>

                  {questions.length > 0 && (
                    <div className="question-content-wrapper">
                      <div className="question-text-wrapper">
                        <div className="question-text-content">
                          {currentQuestion + 1}.{" "}
                          {questions[currentQuestion].question}
                        </div>
                      </div>

                      <div className="options-list">
                        {questions[currentQuestion].options.map(
                          (option, index) => (
                            <div
                              key={index}
                              className={`option-row ${
                                answers[questions[currentQuestion].id] === index
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                handleAnswerSelect(
                                  questions[currentQuestion].id,
                                  index
                                )
                              }>
                              <div className="option-checkbox">
                                <div className="checkbox-inner">
                                  {answers[questions[currentQuestion].id] ===
                                    index && <div className="checkmark">.</div>}
                                </div>
                              </div>
                              <div className="option-text-value">{option}</div>
                            </div>
                          )
                        )}
                      </div>

                      <div className="navigation-buttons">
                        <div className="nav-left">
                          <button
                            className="nav-button secondary-btn"
                            onClick={handleTryLater}
                            disabled={
                              isSubmitting ||
                              isAutoSubmitting ||
                              isExamLocked ||
                              isViolationSubmitInProgress ||
                              answers[questions[currentQuestion]?.id] !==
                                undefined
                            }>
                            Try Later
                          </button>
                          <button
                            className="nav-button clear-btn"
                            onClick={handleClearQuestion}
                            disabled={
                              isSubmitting ||
                              isAutoSubmitting ||
                              isExamLocked ||
                              isViolationSubmitInProgress ||
                              (answers[questions[currentQuestion]?.id] ===
                                undefined &&
                                !tryLaterQuestions.has(currentQuestion + 1))
                            }>
                            Clear
                          </button>
                        </div>
                        <div className="nav-right">
                          <button
                            className="nav-button previous-btn"
                            onClick={() =>
                              setCurrentQuestion((prev) =>
                                Math.max(0, prev - 1)
                              )
                            }
                            disabled={
                              currentQuestion === 0 ||
                              isSubmitting ||
                              isAutoSubmitting ||
                              isExamLocked ||
                              isViolationSubmitInProgress
                            }>
                            Previous
                          </button>
                          <button
                            className="nav-button next-btn"
                            onClick={() =>
                              setCurrentQuestion((prev) =>
                                Math.min(questions.length - 1, prev + 1)
                              )
                            }
                            disabled={
                              currentQuestion === questions.length - 1 ||
                              isSubmitting ||
                              isAutoSubmitting ||
                              isExamLocked ||
                              isViolationSubmitInProgress
                            }>
                            Next
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="sidebar-panel">
            <div className="timer-section">
              <div className="remaining-time">
                <h4>Remaining Time</h4>
                <div className="time-display">
                  <div className="time-section">
                    <div className="time-value">
                      {formatTime(timeRemaining).hours}
                    </div>
                    <div className="time-label">Hours</div>
                  </div>
                  <div className="time-section">
                    <div className="time-value">
                      {formatTime(timeRemaining).minutes}
                    </div>
                    <div className="time-label">Minutes</div>
                  </div>
                  <div className="time-section">
                    <div className="time-value">
                      {formatTime(timeRemaining).seconds}
                    </div>
                    <div className="time-label">Seconds</div>
                  </div>
                </div>
              </div>
            </div>

            {activeExamView !== "descriptive" && (
              <div className="progress-info">
                <div className="questions-count">
                  <img
                    src="/assests/svg/questionMarkIcon.svg"
                    alt="question icon"
                  />
                  Questions: {Object.keys(answers).length} out of{" "}
                  {questions.length}
                </div>

                <div className="questions-grid-panel">
                  <div className="grid-numbers">
                    {questions.map((_, index) => (
                      <div
                        key={index}
                        className={`grid-number ${getQuestionStatus(index)} ${
                          index === currentQuestion ? "current" : ""
                        }`}
                        onClick={() =>
                          !isExamLocked &&
                          !isViolationSubmitInProgress &&
                          setCurrentQuestion(index)
                        }>
                        {index + 1}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="status-indicators">
                  {[
                    { class: "answered-box", label: "Answered" },
                    { class: "try-later-box", label: "Try Later" },
                    { class: "not-viewed-box", label: "Not Viewed" },
                    { class: "viewed-box", label: "Viewed" },
                  ].map(({ class: cls, label }) => (
                    <div key={label} className="indicator-item">
                      <div className={`indicator-box ${cls}`}></div>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="submit-panel">
              <button
                className="submit-assessment"
                onClick={() => {
                  setIsShowExamDetailsPopup(true);
                  if (questionStartTime !== null) {
                    const timeSpent = Math.floor(
                      (Date.now() - questionStartTime) / 1000
                    );
                    setQuestionTimeSpent((prev) => ({
                      ...prev,
                      [currentQuestion]:
                        (prev[currentQuestion] || 0) + timeSpent,
                    }));
                  }
                }}>
                {isSubmitting || isAutoSubmitting
                  ? "Submitting..."
                  : "Submit Assessment"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {isShowEscapeWarningPopup &&
        !isExamLocked &&
        !isViolationSubmitInProgress && (
          <EscapeWarningPopup
            isOpen={isShowEscapeWarningPopup}
            onContinue={handleContinueExam}
            message="You attempted to exit the exam. Please click below to continue your exam."
          />
        )}

      {isShowGuidelinesPopup && (
        <ExamInstructionsModal
          open={isShowGuidelinesPopup}
          onClose={handleGuidelinesAgree}
          instructions={instructionsData.instructions}
          description={instructionsData.description}
          assessmentDetails={popupAssessmentDetails}
        />
      )}

      {isShowEnterFullscreenPopup && (
        <EnterFullscreenPopup
          isOpen={isShowEnterFullscreenPopup}
          onStartExam={handleEnterFullscreenAndStart}
          onRetry={retryFullscreen}
          hasInstructions={hasInstructions}
          error={fullscreenError}
          assessmentDetails={popupAssessmentDetails}
          message={
            hasInstructions
              ? "You have already agreed to the exam instructions. Please click below to enter fullscreen and continue your exam."
              : "Please click below to enter fullscreen mode and start your exam."
          }
        />
      )}

      {isShowExamDetailsPopup && !isViolationSubmitInProgress && (
        <AssessmentDetailsPopup
          isOpen={isShowExamDetailsPopup}
          answers={answers}
          questions={questions}
          assessmentDatas={assessmentDatas}
          questionTimeSpent={questionTimeSpent}
          examType={examType}
          activeExamView={activeExamView}
          assessmentDetails={popupAssessmentDetails}
          onClose={() => setIsShowExamDetailsPopup(false)}
          onSubmit={() => {
            setIsShowExamDetailsPopup(false);
            if (examType === "hybrid" && activeExamView === "mcq") {
              const hasDescriptivePaper = Boolean(
                popupAssessmentDetails?.descriptive_online_paper
              );
              if (hasDescriptivePaper) {
                submitHybridMcqProgressAndContinue();
                return;
              }
            }

            setIsShowSubmitConfirmationPopup(true);
          }}
        />
      )}

      {isShowSubmitConfirmationPopup && !isViolationSubmitInProgress && (
        <AssessmentSubmitConfirmationPopup
          isOpen={isShowSubmitConfirmationPopup}
          onClose={() => setIsShowSubmitConfirmationPopup(false)}
          onSubmit={submitExamFunc}
        />
      )}

      {isCommonSuccessPopup && (
        <CommonSuccessPopup
          isOpen={isCommonSuccessPopup}
          onClose={() => {
            setCommonSuccessPopup(false);
            onClose();
          }}
          innerText="Your assessment has been submitted successfully."
        />
      )}

      {isShowTimeoverPopup && (
        <TimeoverPopup
          isOpen={isShowTimeoverPopup}
          answers={answers}
          questions={questions}
          assessmentDatas={assessmentDatas}
          assessmentDetails={popupAssessmentDetails}
          questionTimeSpent={questionTimeSpent}
          examType={examType}
          activeExamView={activeExamView}
          onClose={handleTimeoverPopupClose}
        />
      )}
    </div>
  );
};

export default ExamPopup;
