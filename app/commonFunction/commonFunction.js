import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";
import testSeriesIcon from "../../public/assests/svg/testSeriesIcon.svg";
import testSeriesActiveIcon from "../../public/assests/svg/testSeriesActiveIcon.svg";
import topicLevelTestSeriesIcon from "../../public/assests/svg/topicLevelTestSeriesIcon.svg";
import topicLevelActiveTestSeriesIcon from "../../public/assests/svg/topicLevelActiveTestSeriesIcon.svg";
import relatedVideosIcon from "../../public/assests/svg/relatedVideoIcon.svg";
import relatedVideosActiveIcon from "../../public/assests/svg/relatedVideoActiveIcon.svg";
import learningMcqIcon from "../../public/assests/svg/mcqIcon.svg";
import learningActiveMcqIcon from "../../public/assests/svg/mcqIconSelect.svg";
import learningContentIcon from "../../public/assests/svg/adaptiveLearningContentIcon.svg";
import learningContentActiveIcon from "../../public/assests/svg/adaptiveLearningContentActiveIcon.svg";
import newAdaptiveLearningIcon from "../../public/assests/svg/newAdaptiveLearningIcon.svg";
import newAdaptiveLearningActiveIcon from "../../public/assests/svg/newAdaptiveLearningActiveIcon.svg";
import activeRecallMcqIcon from "../../public/assests/svg/activeRecallMcqIcon.svg";
import activeRecallActiveMcqIcon from "../../public/assests/svg/activeRecallMcqSelectedIcon.svg";
import newActiveRecallIcon from "../../public/assests/svg/newActiveRecallIcon.svg";
import newActiveRecallActiveIcon from "../../public/assests/svg/newActiveRecallSelectedIcon.svg";
import activeRecallContentIcon from "../../public/assests/svg/activeRecallContentIcon.svg";
import activeRecallActiveContentIcon from "../../public/assests/svg/activeRecallActiveContentIcon.svg";
import adaptiveLearningContentIcon from "../../public/assests/svg/adaptiveLearningContentImage.svg";
import adaptiveLearningActiveContentIcon from "../../public/assests/svg/adaptiveLearningActiveContentImage.svg";
import adaptiveLearningActiveMcqIconIcon from "../../public/assests/svg/adaptiveLearningActiveMcqImage.svg";
import adaptiveLearningMcqIcon from "../../public/assests/svg/adaptiveLearningMcqImage.svg";
import examIcon from "../../public/assests/svg/examIcon.svg";
import examActiveIcon from "../../public/assests/svg/examActiveIcon.svg";
import ContentIcon from "../../public/assests/svg/contentIcon.svg";
import ContentIconActive from "../../public/assests/svg/contentActive.svg";

export function getStudentAuthToken() {
  if (typeof window === "undefined") return "";
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

/** Stable student key for exam lock / attempt storage (never a shared placeholder). */
export function getLoggedInStudentId(assessment) {
  if (typeof window === "undefined") return "";

  const fromAssessment = (
    assessment?.student?.user_id
    || assessment?.student?.userId
    || assessment?.student?.id
  );
  if (fromAssessment) return String(fromAssessment);

  try {
    const token = getStudentAuthToken();
    if (token) {
      const decoded = jwtDecode(token);
      const fromToken = (
        decoded?.user_id
        || decoded?.userId
        || decoded?.username
        || decoded?.sub
        || decoded?.id
      );
      if (fromToken) return String(fromToken);
    }
  } catch {
    // Fall through to local name.
  }

  try {
    const rawName = window.localStorage.getItem("name");
    if (!rawName) return "";
    const parsed = JSON.parse(rawName);
    if (parsed) return String(parsed);
  } catch {
    const rawName = window.localStorage.getItem("name");
    if (rawName) return String(rawName).replace(/^"|"$/g, "");
  }

  return "";
}

export function isTokenValid(token) {
  if (!token) return false;

  const decodedToken = jwtDecode(token);
  const currentTime = Date.now() / 1000;

  return decodedToken.exp > currentTime;
}

export const logout = () => {
  if (typeof window !== "undefined") {
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    });
    localStorage.removeItem("courseName");
    localStorage.removeItem("theme");
    localStorage.removeItem("medsyNewUiEnabled");
    localStorage.removeItem("medsyNewUiModule");
    localStorage.removeItem("medsyNewUiAssessmentPage");
    localStorage.removeItem("token");
    if (!window.location.pathname.includes("/signIn")) {
      window.location.href = "/signIn";
    }
  }
};

export const currentTypeBasedImages = (
  pageType,
  comButClicked,
  currentIndex,
  currentlayer
) => {
  if (pageType === "content") {
    return comButClicked === currentIndex
      ? learningContentActiveIcon
      : learningContentIcon;
  } else if (pageType === "adaptive_learning_mcq") {
    return comButClicked === currentIndex
      ? adaptiveLearningActiveMcqIconIcon
      : adaptiveLearningMcqIcon;
  } else if (pageType === "adaptive_learning_content") {
    return comButClicked === currentIndex
      ? adaptiveLearningActiveContentIcon
      : adaptiveLearningContentIcon;
  } else if (pageType === "mcq") {
    return comButClicked === currentIndex
      ? learningActiveMcqIcon
      : learningMcqIcon;
  } else if (pageType === "test_series" && currentlayer === "layer1") {
    return comButClicked === currentIndex
      ? topicLevelActiveTestSeriesIcon
      : topicLevelTestSeriesIcon;
  } else if (pageType === "test_series") {
    return comButClicked === currentIndex
      ? testSeriesActiveIcon
      : testSeriesIcon;
  } else if (pageType === "related_videos") {
    return comButClicked === currentIndex
      ? relatedVideosActiveIcon
      : relatedVideosIcon;
  } else if (pageType === "active_recall") {
    return comButClicked === currentIndex
      ? newActiveRecallActiveIcon
      : newActiveRecallIcon;
  } else if (pageType === "active_recall_mcq") {
    return comButClicked === currentIndex
      ? activeRecallActiveMcqIcon
      : activeRecallMcqIcon;
  } else if (pageType === "active_recall_content") {
    return comButClicked === currentIndex
      ? activeRecallActiveContentIcon
      : activeRecallContentIcon;
  } else if (pageType === "adaptive_learning") {
    return comButClicked === currentIndex
      ? newAdaptiveLearningActiveIcon
      : newAdaptiveLearningIcon;
  } else if (pageType === "exam") {
    return comButClicked === currentIndex ? examActiveIcon : examIcon;
  } else {
    return comButClicked === currentIndex ? ContentIconActive : ContentIcon;
  }
};
