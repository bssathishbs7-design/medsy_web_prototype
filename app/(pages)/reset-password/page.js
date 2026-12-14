import dynamic from "next/dynamic";
import "../../styles/scss/components/forgetPassword.scss";
const ResetPasswordPage = dynamic(
  () => import("../../components/resetPassword"),
);
import loginBackground from "../../../public/assests/svg/loginbackground.svg";

const ResetPassword = () => {
  const bgUrl = loginBackground.src;
  return (
    <div
      className="sign-in-page"
      style={{
        backgroundImage: `url(${bgUrl})`,
      }}
    >
      <ResetPasswordPage />
    </div>
  );
};

export default ResetPassword;
