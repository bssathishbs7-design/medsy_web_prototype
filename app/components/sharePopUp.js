// "use client";

// import React, { useEffect, useState } from "react";
// import dynamic from "next/dynamic";
// import Image from "next/image";
// import CopyToBoardIcon from "../../public/assests/images/copytoclipboard.png";
// import TickIcon from "../../public/assests/svg/tick.svg";
// import "../styles/scss/components/sharePopUp.scss";

// const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
// const XIcon = dynamic(() => import("react-share").then((mod) => mod.XIcon), {
//   ssr: false,
// });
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
// const TwitterIcon = dynamic(
//   () => import("react-share").then((mod) => mod.TwitterIcon),
//   { ssr: false }
// );
// const WhatsappIcon = dynamic(
//   () => import("react-share").then((mod) => mod.WhatsappIcon),
//   { ssr: false }
// );

// const SharePopUp = ({ open, setopen }) => {
//   const [copied, setcopied] = useState(false);
//   const [pathname, setPathname] = useState("");

//   useEffect(() => {
//     setPathname(window.location.href);
//   }, [open]);

//   const copyToClipBoard = async () => {
//     try {
//       await navigator.clipboard.writeText(pathname);
//       setcopied(true);
//     } catch (error) {
//       console.log(error);
//     }
//   };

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

//   return (
//     <Modal
//       open={open}
//       onClose={() => {
//         setopen(false);
//         setcopied(false);
//       }}
//       className="share-modal-container d-flex-full">
//       <div className="share-container d-flex-col gap-16">
//         <span className="share-container-title">Copy URL</span>
//         <div className="copy-to-clipboard d-flex gap-16">
//           <input type="text" defaultValue={pathname} readOnly />
//           <div
//             className="copy-link-container d-flex-al gap-8 cursor-ptr"
//             onClick={copyToClipBoard}>
//             {!copied ? (
//               <>
//                 <Image
//                   src={CopyToBoardIcon}
//                   alt="Copy"
//                   width={16}
//                   height={16}
//                 />
//                 <span className="copy-link-text">Copy link</span>
//               </>
//             ) : (
//               <>
//                 <Image src={TickIcon} alt="Copied" width={16} height={16} />
//                 <span className="copied-text">Copied</span>
//               </>
//             )}
//           </div>
//         </div>

//         <div className="share-via d-flex-col gap-16">
//           <span>Share via</span>
//           <div className="share-via-icons-grid">
//             {shareButtons.map(({ Button, Icon }, index) => (
//               <Button key={index} url={pathname}>
//                 <Icon size={32} round />
//               </Button>
//             ))}
//           </div>
//         </div>
//       </div>
//     </Modal>
//   );
// };

// export default SharePopUp;

"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import CopyToBoardIcon from "../../public/assests/images/copytoclipboard.png";
import TickIcon from "../../public/assests/svg/tick.svg";
import "../styles/scss/components/sharePopUp.scss";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
const XIcon = dynamic(() => import("react-share").then((mod) => mod.XIcon), {
  ssr: false,
});
const EmailShareButton = dynamic(
  () => import("react-share").then((mod) => mod.EmailShareButton),
  { ssr: false }
);
const FacebookShareButton = dynamic(
  () => import("react-share").then((mod) => mod.FacebookShareButton),
  { ssr: false }
);
const FacebookMessengerShareButton = dynamic(
  () => import("react-share").then((mod) => mod.FacebookMessengerShareButton),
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
const FacebookMessengerIcon = dynamic(
  () => import("react-share").then((mod) => mod.FacebookMessengerIcon),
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
const TwitterIcon = dynamic(
  () => import("react-share").then((mod) => mod.TwitterIcon),
  { ssr: false }
);
const WhatsappIcon = dynamic(
  () => import("react-share").then((mod) => mod.WhatsappIcon),
  { ssr: false }
);

const SharePopUp = ({ open, setopen }) => {
  const [copied, setcopied] = useState(false);
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    setPathname(window.location.href);
  }, [open]);

  const copyToClipBoard = async () => {
    try {
      await navigator.clipboard.writeText(pathname);
      setcopied(true);
    } catch (error) {
      console.log(error);
    }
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
    <Modal
      open={open}
      onClose={() => {
        setopen(false);
        setcopied(false);
      }}
      className="share-modal-container d-flex-full"
    >
      <div className="share-container d-flex-col gap-16">
        <span className="share-container-title">Copy URL</span>
        <div className="copy-to-clipboard d-flex gap-16">
          <input type="text" defaultValue={pathname} readOnly />
          <div
            className="copy-link-container d-flex-al gap-8 cursor-ptr"
            onClick={copyToClipBoard}
          >
            {!copied ? (
              <>
                <Image
                  src={CopyToBoardIcon}
                  alt="Copy"
                  width={16}
                  height={16}
                />
                <span className="copy-link-text">Copy link</span>
              </>
            ) : (
              <>
                <Image src={TickIcon} alt="Copied" width={16} height={16} />
                <span className="copied-text">Copied</span>
              </>
            )}
          </div>
        </div>

        <div className="share-via d-flex-col gap-16">
          <span>Share via</span>
          <div className="share-via-icons-grid">
            {shareButtons.map(({ Button, Icon }, index) => (
              <Button key={index} url={pathname}>
                <Icon size={32} round />
              </Button>
            ))}

            <div className="cursor-ptr" onClick={handleEmailClick}>
              <EmailIcon size={32} round />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SharePopUp;
