"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { firebaseauth } from "../fireBaseConfig";
import { signOutApi } from "../helper/apicalls/profile";
import Cookies from "js-cookie";
import { Icons } from "../helper/common/allIconsData";
import "../styles/scss/components/confirmSignOutPopup.scss";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });

const ConfirmSignOutPopup = ({ open, setOpen }) => {
  const router = useRouter();
  const token = Cookies.get("token");
  const icons = Icons();

  // const handleSignOut = async (e) => {
  //   e.preventDefault();
  //   await signOutApi(token);
  //   await signOut(firebaseauth);
  //   Cookies?.remove("token");
  //   Cookies?.remove("course");
  //   localStorage?.removeItem("name");
  //   localStorage.removeItem("courseName");
  //   localStorage.removeItem("NavbarDataCalling");
  //   localStorage.removeItem("institution");
  //   localStorage.removeItem("data");
  //   localStorage.removeItem("theme");
  //   router.push("/signIn");
  //   setTimeout(() => {
  //     window.location.reload();
  //   }, 50);
  //   setOpen(false);
  // };

  const handleSignOut = async (e) => {
    e.preventDefault();
    try {
      await signOutApi(token);
      await signOut(firebaseauth);
    } catch (err) {
      console.error("Error during signout:", err);
    } finally {
      Cookies?.remove("token");
      Cookies?.remove("course");
      localStorage?.removeItem("name");
      localStorage.removeItem("courseName");
      localStorage.removeItem("NavbarDataCalling");
      localStorage.removeItem("institution");
      localStorage.removeItem("data");
      localStorage.removeItem("theme");
      localStorage.setItem("isCollapse", JSON.stringify(false));
      localStorage.removeItem("yearKey");
      localStorage?.removeItem("institutionArray");
      localStorage?.removeItem("universityArray");
      localStorage.removeItem("role");

      try {
        router.replace("/signIn");
      } catch {
        window.location.href = "/signIn";
      }

      setOpen(false);
    }
  };

  return (
    <div>
      <Modal
        keepMounted
        open={open}
        onClose={() => setOpen(false)}
        style={{ backdropFilter: "blur(7px)", background: "transparent" }}
        className="confirm-sign-out-model d-flex-col gap-16">
        <div className="confirm-sign-out d-flex-col">
          <div
            className="cancel-btn d-flex-jb cursor-ptr"
            onClick={() => setOpen(false)}>
            <Image src={icons[0].crossIcon} width={24} height={24} alt="alt" />
          </div>
          <p>Confirm Sign Out</p>
          <div className="confirm-btn d-flex-jb">
            <button
              className="cancel-btn cursor-ptr"
              onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              className="log-out-btn cursor-ptr"
              onClick={(e) => handleSignOut(e)}>
              Sign Out
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ConfirmSignOutPopup;
