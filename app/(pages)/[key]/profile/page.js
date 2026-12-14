import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../../../loading"));
import "../../../styles/scss/profile.scss";
const ProfileWrapper = dynamic(() =>
  import("../../../components/profileWrapper")
);

let isLoading = false;

const page = () => {
  return (
    <>
      {isLoading && <Loader />}
      <div className="profile-page">
        <ProfileWrapper />
      </div>
    </>
  );
};

export default page;
