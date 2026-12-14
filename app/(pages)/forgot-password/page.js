import dynamic from "next/dynamic";
import "../../styles/scss/components/forgetPassword.scss";
const ForgetPasswordPage = dynamic(
  () => import("../../components/forgetPassword"),
);
import loginBackground from "../../../public/assests/svg/loginbackground.svg";

const ForgetPassword = () => {
  const bgUrl = loginBackground.src;
  return (
    <div
      className="sign-in-page"
      style={{
        backgroundImage: `url(${bgUrl})`,
      }}
    >
      <ForgetPasswordPage />
    </div>
  );
};

export default ForgetPassword;
