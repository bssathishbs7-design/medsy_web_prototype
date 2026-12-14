import dynamic from "next/dynamic";
import "../../styles/scss/components/signInpage.scss";
const SignInPage = dynamic(() => import("../../components/signInPage"));
import loginBackground from "../../../public/assests/svg/loginbackground.svg";

const SignIn = () => {
  const bgUrl = loginBackground.src;
  return (
    <div
      className="sign-in-page"
      style={{
        backgroundImage: `url(${bgUrl})`,
      }}
    >
      <SignInPage />
    </div>
  );
};

export default SignIn;
