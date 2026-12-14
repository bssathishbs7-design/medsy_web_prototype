"use client";
import { useTheme } from "../../components/themeContent";

export const Icons = () => {
  const { theme } = useTheme();
  return [
    {
      adaptiveLearningimg:
        theme === "dark" ? "/assests/svg/adaptiveLearningimg.svg" : "",
      aipowerednotesicon: "/assests/svg/aipowerednotesicon.svg",
      crossIcon:
        theme === "dark"
          ? "/assests/svgDark/crossIconDark.svg"
          : "/assests/svg/crossIcon.svg",
      gridIcon:
        theme === "dark"
          ? "/assests/svgDark/gridIconDark.svg"
          : "/assests/svg/gridIcon.svg",
      listIcon:
        theme === "dark"
          ? "/assests/svgDark/listIconDark.svg"
          : "/assests/svg/listViewIcon.svg",
      gridIconActive:
        theme === "dark"
          ? "/assests/svg/gridActiveIcon.svg"
          : "/assests/svg/gridActiveIcon.svg",
      listIconActive:
        theme === "dark"
          ? "/assests/svg/listActiveIcon.svg"
          : "/assests/svg/listActiveIcon.svg",
      filterIcon:
        theme === "dark"
          ? "/assests/svg/filterIcon.svg"
          : "/assests/svg/filterIcon.svg",
      dashboardIcon:
        theme === "dark"
          ? "/assests/svgDark/dashboardIconDark.svg"
          : "/assests/svg/dashboardIcon.svg",
      learnIcon:
        theme === "dark"
          ? "/assests/svgDark/learnIconDark.svg"
          : "/assests/svg/learnIcon.svg",
      competitiveIcon:
        theme === "dark"
          ? "/assests/svgDark/competitiveIconDark.svg"
          : "/assests/svg/competitiveIcon.svg",
      notesIcon:
        theme === "dark"
          ? "/assests/svgDark/notesIconDark.svg"
          : "/assests/svg/notesIcon.svg",
           myAssessmentIcon:
        theme === "dark"
          ? "/assests/svgDark/activeMyAssessmentIcon.svg"
          : "/assests/svg/inActiveMyAssessmentIcon.svg",
      savedIcon:
        theme === "dark"
          ? "/assests/svgDark/savedIconDark.svg"
          : "/assests/svg/savedIcon.svg",
      analyticsAndReportIcon:
        theme === "dark"
          ? "/assests/svgDark/analyticsAndReportIconDark.svg"
          : "/assests/svg/analyticsAndReportIcon.svg",
      termsAndConditionIcon:
        theme === "dark"
          ? "/assests/svgDark/termsAndConditionNavbarIconDark.svg"
          : "/assests/svg/termsAndConditionNavbarIcon.svg",
      saveIcon:
        theme === "dark"
          ? "/assests/svgDark/saveIconDark.svg"
          : "/assests/svg/savedIcon.svg",
      activeRecallIcon:
        theme === "dark"
          ? "/assests/svgDark/activeRecallDarkIcon.svg"
          : "/assests/svg/activeRecallNormalIcon.svg",
      adaptiveLearningIcon:
        theme === "dark"
          ? "/assests/svgDark/adaptiveLearningDarkIcon.svg"
          : "/assests/svg/adaptiveLearningIcon.svg",
      fullScreen:
        theme === "dark"
          ? "/assests/svgDark/fullScreenDark.svg"
          : "/assests/svg/fullScreen.svg",
      previousIcon:
        theme === "dark"
          ? "/assests/svgDark/previousIconDark.svg"
          : "/assests/svg/previousIcon.svg",
      nextIcon:
        theme === "dark"
          ? "/assests/svgDark/nextIconDark.svg"
          : "/assests/svg/nextIcon.svg",
      newNoteIcon:
        theme === "dark"
          ? "/assests/svgDark/newNoteIconDark.svg"
          : "/assests/svg/newNoteIcon.svg",
      collapseIconLeft:
        theme === "dark"
          ? "/assests/svgDark/collapseIconLeftDark.svg"
          : "/assests/svg/collapseIconLeft.svg",
      collapseIconRight:
        theme === "dark"
          ? "/assests/svgDark/collapseIconRightDark.svg"
          : "/assests/svg/collapseIconRight.svg",
      copyIcon:
        theme === "dark"
          ? "/assests/svgDark/copyIconDark.svg"
          : "/assests/svgDark/copyIconDark.svg",
      mcqIcon:
        theme === "dark"
          ? "/assests/svgDark/mcqIconDark.svg"
          : "/assests/svg/mcqIcon.svg",
      contentIcon:
        theme === "dark"
          ? "/assests/svgDark/contentIconDark.svg"
          : "/assests/svg/contentIcon.svg",
      labglassIcon:
        theme === "dark"
          ? "/assests/svg/labglass.svg"
          : "/assests/svg/labglass.svg",
    },
  ];
};
