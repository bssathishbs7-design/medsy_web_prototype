import dynamic from "next/dynamic";
import "../../styles/scss/components/signInpage.scss";
const SignUpPage = dynamic(() => import("../../components/signUpPage"));
import loginBackground from "../../../public/assests/svg/loginbackground.svg";

const SignUp = () => {
  const bgUrl = loginBackground.src;
  return (
    <div
      className="sign-up-page"
      style={{
        backgroundImage: `url(${bgUrl})`,
      }}
    >
      <SignUpPage />
    </div>
  );
};

export default SignUp;
