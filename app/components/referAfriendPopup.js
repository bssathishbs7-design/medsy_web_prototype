// "use client";

// import dynamic from "next/dynamic";
// import { useState } from "react";
// import "../styles/scss/components/referAfriendPopup.scss";
// import Image from "next/image";
// import Cookies from "js-cookie";
// import { Icons } from "../helper/common/allIconsData";
// import completedIcon from "../../public/assests/svg/completedIcon.svg";

// const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
// const Loader = dynamic(() => import("../loading"), { ssr: false });
// const EmailShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.EmailShareButton),
//   { ssr: false }
// );
// const FacebookShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.FacebookShareButton),
//   { ssr: false }
// );
// const FacebookMessengerShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.FacebookMessengerShareButton),
//   { ssr: false }
// );
// const LinkedinShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.LinkedinShareButton),
//   { ssr: false }
// );
// const TelegramShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.TelegramShareButton),
//   { ssr: false }
// );
// const ThreadsShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.ThreadsShareButton),
//   { ssr: false }
// );
// const TwitterShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.TwitterShareButton),
//   { ssr: false }
// );
// const WhatsappShareButton = dynamic(
//   () => import("react-share").then((mod) => mod.WhatsappShareButton),
//   { ssr: false }
// );

// const EmailIcon = dynamic(
//   () => import("react-share").then((mod) => mod.EmailIcon),
//   { ssr: false }
// );
// const FacebookIcon = dynamic(
//   () => import("react-share").then((mod) => mod.FacebookIcon),
//   { ssr: false }
// );
// const FacebookMessengerIcon = dynamic(
//   () => import("react-share").then((mod) => mod.FacebookMessengerIcon),
//   { ssr: false }
// );
// const LinkedinIcon = dynamic(
//   () => import("react-share").then((mod) => mod.LinkedinIcon),
//   { ssr: false }
// );
// const TelegramIcon = dynamic(
//   () => import("react-share").then((mod) => mod.TelegramIcon),
//   { ssr: false }
// );
// const ThreadsIcon = dynamic(
//   () => import("react-share").then((mod) => mod.ThreadsIcon),
//   { ssr: false }
// );
// const XIcon = dynamic(() => import("react-share").then((mod) => mod.XIcon), {
//   ssr: false,
// });
// const WhatsappIcon = dynamic(
//   () => import("react-share").then((mod) => mod.WhatsappIcon),
//   { ssr: false }
// );

// // import Button from "@mui/material/Button";

// const ReferAFriend = ({ referFriendOpen, setReferFriedOpen, referralCode }) => {
//   const token = Cookies.get("token");
//   const icons = Icons();
//   const [isLoading, setIsLoading] = useState(false);
//   const [copied, setCopied] = useState(false);

//   const shareButtons = [
//     { Button: FacebookShareButton, Icon: FacebookIcon },
//     // { Button: FacebookMessengerShareButton, Icon: FacebookMessengerIcon },
//     { Button: WhatsappShareButton, Icon: WhatsappIcon },
//     { Button: TwitterShareButton, Icon: XIcon },
//     { Button: TelegramShareButton, Icon: TelegramIcon },
//     { Button: LinkedinShareButton, Icon: LinkedinIcon },
//     { Button: EmailShareButton, Icon: EmailIcon },
//     { Button: ThreadsShareButton, Icon: ThreadsIcon },
//   ];

//   const handleclose = () => {
//     setReferFriedOpen(false);
//   };
//   const fullUrl = window.location.href;
//   const cleanedUrl = fullUrl.replace(/\/profile$/, "");
//   const referalUrl = `${cleanedUrl}/signUp?referral_code=${referralCode}`;
//   const handleCopy = () => {
//     navigator.clipboard.writeText(referralCode);
//     setCopied(true);
//     setTimeout(() => setCopied(false), 2000);
//   };

//   return (
//     <div>
//       <Modal
//         keepMounted
//         open={referFriendOpen}
//         onClose={handleclose}
//         style={{ backdropFilter: "blur(7px)", background: "transparent" }}
//         className="accounts-details-main-wrapper d-flex-col gap-16">
//         <div className="accounts-details d-flex-col gap-16">
//           <div
//             className="cancel-btn d-flex-jb cursor-ptr"
//             onClick={handleclose}>
//             <Image src={icons[0].crossIcon} width={24} height={24} alt="alt" />
//           </div>
//           <h2>Refer A Friend & Earn Coins</h2>
//           <div className="input-section">
//             <input
//               type="text"
//               value={referralCode}
//               className="number-input"
//               readOnly
//             />
//             <div className="copy-btn d-flex-jb cursor-ptr" onClick={handleCopy}>
//               {copied ? (
//                 <Image
//                   src={completedIcon}
//                   width={24}
//                   height={24}
//                   alt="copied"
//                 />
//               ) : (
//                 <Image
//                   src={icons[0].copyIcon}
//                   width={24}
//                   height={24}
//                   alt="copy"
//                 />
//               )}
//             </div>
//           </div>
//           <div className="icons-wrapper">
//             {shareButtons.map(({ Button, Icon }, index) => {
//               return (
//                 <div key={index} className="icons">
//                   <Button key={index} url={referalUrl}>
//                     <Icon size={32} round />
//                   </Button>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </Modal>
//       {isLoading && <Loader />}
//     </div>
//   );
// };

// export default ReferAFriend;

"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import "../styles/scss/components/referAfriendPopup.scss";
import Image from "next/image";
import Cookies from "js-cookie";
import { Icons } from "../helper/common/allIconsData";
import completedIcon from "../../public/assests/svg/completedIcon.svg";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
const Loader = dynamic(() => import("../loading"), { ssr: false });
const FacebookShareButton = dynamic(
  () => import("react-share").then((mod) => mod.FacebookShareButton),
  { ssr: false }
);
const LinkedinShareButton = dynamic(
  () => import("react-share").then((mod) => mod.LinkedinShareButton),
  { ssr: false }
);
const TelegramShareButton = dynamic(
  () => import("react-share").then((mod) => mod.TelegramShareButton),
  { ssr: false }
);
const ThreadsShareButton = dynamic(
  () => import("react-share").then((mod) => mod.ThreadsShareButton),
  { ssr: false }
);
const TwitterShareButton = dynamic(
  () => import("react-share").then((mod) => mod.TwitterShareButton),
  { ssr: false }
);
const WhatsappShareButton = dynamic(
  () => import("react-share").then((mod) => mod.WhatsappShareButton),
  { ssr: false }
);

const EmailIcon = dynamic(
  () => import("react-share").then((mod) => mod.EmailIcon),
  { ssr: false }
);
const FacebookIcon = dynamic(
  () => import("react-share").then((mod) => mod.FacebookIcon),
  { ssr: false }
);
const LinkedinIcon = dynamic(
  () => import("react-share").then((mod) => mod.LinkedinIcon),
  { ssr: false }
);
const TelegramIcon = dynamic(
  () => import("react-share").then((mod) => mod.TelegramIcon),
  { ssr: false }
);
const ThreadsIcon = dynamic(
  () => import("react-share").then((mod) => mod.ThreadsIcon),
  { ssr: false }
);
const XIcon = dynamic(() => import("react-share").then((mod) => mod.XIcon), {
  ssr: false,
});
const WhatsappIcon = dynamic(
  () => import("react-share").then((mod) => mod.WhatsappIcon),
  { ssr: false }
);

const ReferAFriend = ({ referFriendOpen, setReferFriedOpen, referralCode }) => {
  const token = Cookies.get("token");
  const icons = Icons();
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleclose = () => {
    setReferFriedOpen(false);
  };

  const fullUrl = window.location.href;
  const cleanedUrl = fullUrl.replace(/\/profile$/, "");
  const referalUrl = `${cleanedUrl}/signUp?referral_code=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmailClick = () => {
    const subject = encodeURIComponent("Check this out");
    const body = encodeURIComponent(
      `Here's something interesting: ${window.location.href}`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
    window.open(gmailUrl, "_blank");
  };

  const shareButtons = [
    { Button: FacebookShareButton, Icon: FacebookIcon },
    { Button: WhatsappShareButton, Icon: WhatsappIcon },
    { Button: TwitterShareButton, Icon: XIcon },
    { Button: TelegramShareButton, Icon: TelegramIcon },
    { Button: LinkedinShareButton, Icon: LinkedinIcon },
    { Button: ThreadsShareButton, Icon: ThreadsIcon },
  ];

  return (
    <div>
      <Modal
        keepMounted
        open={referFriendOpen}
        onClose={handleclose}
        style={{ backdropFilter: "blur(7px)", background: "transparent" }}
        className="accounts-details-main-wrapper d-flex-col gap-16"
      >
        <div className="accounts-details d-flex-col gap-16">
          <div
            className="cancel-btn d-flex-jb cursor-ptr"
            onClick={handleclose}
          >
            <Image src={icons[0].crossIcon} width={24} height={24} alt="alt" />
          </div>
          <h2>Refer A Friend & Earn Coins</h2>
          <div className="input-section">
            <input
              type="text"
              value={referralCode}
              className="number-input"
              readOnly
            />
            <div className="copy-btn d-flex-jb cursor-ptr" onClick={handleCopy}>
              {copied ? (
                <Image
                  src={completedIcon}
                  width={24}
                  height={24}
                  alt="copied"
                />
              ) : (
                <Image
                  src={icons[0].copyIcon}
                  width={24}
                  height={24}
                  alt="copy"
                />
              )}
            </div>
          </div>
          <div className="icons-wrapper">
            {shareButtons.map(({ Button, Icon }, index) => (
              <div key={index} className="icons">
                <Button url={referalUrl}>
                  <Icon size={32} round />
                </Button>
              </div>
            ))}
            <div className="icons cursor-ptr" onClick={handleEmailClick}>
              <EmailIcon size={32} round />
            </div>
          </div>
        </div>
      </Modal>
      {isLoading && <Loader />}
    </div>
  );
};

export default ReferAFriend;
