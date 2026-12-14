import React, { useState, useEffect, forwardRef } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/accountPreference.scss";
import Image from "next/image";
import whatsappIcon from "../../public/assests/svg/whatsappIcon.svg";
import googleIcon from "../../public/assests/svg/emailGoogleLogo.svg";
import cancelActive from "../../public/assests/svg/crossActiveIcon.svg";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import KeyboardArrowDownOutlinedIcon from "@mui/icons-material/KeyboardArrowDownOutlined";
import ListItemIcon from "@mui/material/ListItemIcon";
import GoogleIcon from "@mui/icons-material/Google";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import InstagramIcon from "@mui/icons-material/Instagram";
import XIcon from "@mui/icons-material/X";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import EmailIcon from "@mui/icons-material/Email";
const AddedAcountsDetails = dynamic(
  () => import("../components/addedAccountsDetailsPopup"),
  { ssr: false },
);
const ReferAFriend = dynamic(() => import("../components/referAfriendPopup"), {
  ssr: false,
});
const Loader = dynamic(() => import("../loading"), { ssr: false });
import { unlinkAccountApi } from "../helper/apicalls/profile";
import userDeleteApi from "../helper/apicalls/common/userDelete";
import { useTheme } from "./themeContent";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

import ToolTipAndLink from "./toolTipAndLink";

const CustomIcon = forwardRef((props, ref) => (
  <KeyboardArrowDownOutlinedIcon
    {...props}
    ref={ref}
    style={{
      cursor: "pointer",
      color: "var(--primaryButtonTextColor)",
      fontSize: "16",
    }}
  />
));

// const menuData = [
//   { name: "Link another account", value: "def" },
//   {
//     name: "Email",
//     value: "google",
//     icon: <GoogleIcon style={{ cursor: "pointer", fontSize: "20" }} />,
//   },
//   { name: "Whatsapp", value: "whatsapp", icon: <WhatsAppIcon /> },
//   { name: "Instagram", value: "instagram", icon: <InstagramIcon /> },
//   { name: "X", value: "x", icon: <XIcon /> },
//   { name: "LinkedIn", value: "linkedin", icon: <LinkedInIcon /> },
// ];
const menuData = [
  { name: "Link another account", value: "def" },
  {
    name: "Email",
    value: "google",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Gmail_Icon.png"
        alt="Gmail"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
  {
    name: "Whatsapp",
    value: "whatsapp",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
  {
    name: "Instagram",
    value: "instagram",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg"
        alt="Instagram"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
  {
    name: "X",
    value: "x",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/5/53/X_logo_2023_original.svg"
        alt="X"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
  {
    name: "LinkedIn",
    value: "linkedin",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png"
        alt="LinkedIn"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
  {
    name: "Facebook",
    value: "facebook",
    icon: (
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png"
        alt="Facebook"
        style={{ width: 20, height: 20 }}
      />
    ),
  },
];

const AccountPreference = ({ userData, handleRefresh, getUserInformation }) => {
  const [userName, setUserName] = useState(userData?.user?.username || "");
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [instagram, setInstagram] = useState("");
  const [linkedIn, setLinkedIn] = useState("");
  const [facebook, setFacebook] = useState("");
  const [x, setX] = useState("");
  const { theme, toggleTheme } = useTheme();
  const [selectedValue, setSelectedValue] = useState("def");
  const [open, setOpen] = useState(false);
  const [itemValue, setItemValue] = useState("");
  const [referFriendOpen, setReferFriedOpen] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [showUnlinkPopup, setShowUnlinkPopup] = useState(false);
  const [unlinkAccount, setUnlinkAccount] = useState("");
  const [showLoader, setShowLoader] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  // const handleChange = (e) => {
  //   e.preventDefault();
  //   setUserName(e.target.value);
  // };
  const [addedAccounts, setAddedAccounts] = useState({
    email: "",
    number: "",
    // instagram: "",
    // x: "",
    // linkedin: "",
  });
  const router = useRouter();
  const token = Cookies.get("token");
  const [openDropdown, setOpenDropdown] = useState(false);
  const [showChangePasswordPopup, setShowChangePasswordPopup] = useState(false);

  const filteredItems = menuData.filter(
    (item) => !Object.values(addedAccounts).includes(item.value),
  );
  const onlyLinkItem =
    filteredItems.length === 1 &&
    filteredItems[0]?.name === "Link another account";

  useEffect(() => {
    if (userData?.user?.username) {
      setUserName(userData?.user?.username);
    }
    if (userData?.user?.referral_code) {
      setReferralCode(userData?.user?.referral_code);
    }
    if (userData?.Linked_login) {
      userData?.Linked_login.forEach((data) => {
        switch (data?.login_method) {
          case "google":
          case "email":
            setEmail(data);
            setAddedAccounts((prev) => ({
              ...prev,
              email: data?.login_method,
            }));
            break;

          case "facebook":
            setFacebook(data);
            setAddedAccounts((prev) => ({
              ...prev,
              facebook: data?.login_method,
            }));
            break;

          case "whatsapp":
            setNumber(data);
            setAddedAccounts((prev) => ({
              ...prev,
              number: data?.login_method,
            }));
            break;

          case "instagram":
            setInstagram(data);
            setAddedAccounts((prev) => ({
              ...prev,
              instagram: data?.login_method,
            }));
            break;

          case "linkedin":
            setLinkedIn(data);
            setAddedAccounts((prev) => ({
              ...prev,
              linkedin: data?.login_method,
            }));
            break;

          case "x":
            setX(data);
            setAddedAccounts((prev) => ({ ...prev, x: data?.login_method }));
            break;
          default:
            break;
        }
      });
    }
  }, []);

  const handleReferAfriendClick = () => {
    setReferFriedOpen(true);
  };

  const handleLinkedAccountSelectClick = (e, value) => {
    e.preventDefault();
    setOpen(true);
    setItemValue(value === "email" ? "google" : value);
  };

  const handleUnlinkAccount = async () => {
    setShowLoader(true);
    try {
      await unlinkAccountApi(token, { login_method: unlinkAccount });
      getUserInformation();
      handleRefresh();
    } catch (error) {
      console.error(error);
    } finally {
      setShowUnlinkPopup(false);
      setShowLoader(false);
    }
  };

  const handleDeleteAccount = async () => {
    setShowLoader(true);
    try {
      await userDeleteApi(token);
      Cookies.remove("token");
      Cookies.remove("user");
      router.replace("/signIn");
    } catch (error) {
      console.error(error);
    } finally {
      setShowDeletePopup(false);
      setShowLoader(false);
    }
  };

  const handleOpenUnlinkPopup = (e, value) => {
    setShowUnlinkPopup(true);
  };

  return (
    <div className="preference-container d-flex-col">
      <div className="account-preference-container">
        <div className="account-preference d-flex-col">
          <form className="account-form d-flex-col">
            <div className="account-control d-flex-col">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                name="username"
                value={userName}
                // onChange={handleChange}
                placeholder="Your Username"
                disabled
              />
            </div>
            {/* <div className='account-control d-flex-col'>
              <button
                className={`submit-account d-flex-al gap-8 cursor-ptr ${
                  userName ? 'active-account' : null
                }`}
                type='submit'
              >
                {userName ? (
                  <Image
                    src={saveActiveIcon}
                    alt='saveActive'
                    height={16}
                    width={16}
                  />
                ) : (
                  <Image
                    src={saveLightIcon}
                    alt='save'
                    height={16}
                    width={16}
                  />
                )}
                Save
              </button>
            </div> */}
          </form>
          <div className="linked-social-media d-flex-col gap-8">
            <label>Linked Social Media</label>
            <div className="linked-media d-flex-col gap-8">
              {email ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    <ListItemIcon>{menuData[1].icon}</ListItemIcon>
                    <ToolTipAndLink value={email?.email} />
                    {/* <p>{email?.email}</p> */}
                  </div>
                  {!email?.default === true ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={(e) => {
                        handleOpenUnlinkPopup();
                        setUnlinkAccount("google");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Default
                    </button>
                  )}
                </div>
              ) : null}
              {number ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    <Image
                      src={whatsappIcon}
                      alt="icon"
                      height={24}
                      width={24}
                    />
                    <ToolTipAndLink value={number?.phone_no} />
                    {/* <p>{number?.phone_no}</p> */}
                  </div>
                  {!number?.default === true ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={(e) => {
                        handleOpenUnlinkPopup(e);
                        setUnlinkAccount("whatsapp");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Default
                    </button>
                  )}
                </div>
              ) : null}
              {instagram ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    {/* <InstagramIcon /> */}
                    <Image
                      src={
                        "https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg"
                      }
                      alt="icon"
                      height={24}
                      width={24}
                    />
                    <ToolTipAndLink value={instagram?.email} />
                    {/* <p>{instagram?.email}</p> */}
                  </div>
                  {!instagram?.default === true ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={(e) => {
                        handleOpenUnlinkPopup();
                        setUnlinkAccount("instagram");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Unlink
                    </button>
                  )}
                </div>
              ) : null}
              {linkedIn ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    {/* <LinkedInIcon /> */}
                    <img
                      src={
                        "https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png"
                      }
                      alt="icon"
                      height={23}
                      width={23}
                    />
                    <ToolTipAndLink value={linkedIn?.email} />
                    {/* <p>{linkedIn?.email}</p> */}
                  </div>
                  {!linkedIn?.default === true ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={(e) => {
                        handleOpenUnlinkPopup();
                        setUnlinkAccount("linkedin");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Unlink
                    </button>
                  )}
                </div>
              ) : null}
              {facebook ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    <ListItemIcon>
                      {menuData.find((item) => item.value === "facebook")?.icon}
                    </ListItemIcon>
                    <ToolTipAndLink value={facebook?.email} />
                  </div>

                  {!facebook?.default ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={() => {
                        handleOpenUnlinkPopup();
                        setUnlinkAccount("facebook");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Default
                    </button>
                  )}
                </div>
              ) : null}

              {x ? (
                <div className="media d-flex-jb">
                  <div className="media-div d-flex-al gap-8">
                    <XIcon />
                    <ToolTipAndLink value={x?.email} />
                    {/* <p>{x?.email}</p> */}
                  </div>
                  {!x?.default === true ? (
                    <button
                      className="unlink-btn d-flex-al gap-8 cursor-ptr"
                      onClick={(e) => {
                        handleOpenUnlinkPopup();
                        setUnlinkAccount("x");
                      }}
                    >
                      <Image
                        src={cancelActive}
                        alt="cross"
                        width={16}
                        height={16}
                      />
                      Unlink
                    </button>
                  ) : (
                    <button className="defualt-btn disable d-flex-al gap-8 cursor-ptr">
                      Unlink
                    </button>
                  )}
                </div>
              ) : null}
            </div>

            <div className="link-account-select-wrapper">
              <Select
                className="link-another-account-wrapper"
                displayEmpty={true}
                IconComponent={CustomIcon}
                value={selectedValue}
                open={openDropdown}
                onOpen={() => {
                  if (!onlyLinkItem) {
                    setOpenDropdown(true);
                  }
                }}
                onClose={() => setOpenDropdown(false)}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      "& .MuiMenuItem-root": {
                        backgroundColor: "var(--commonContainerBackground)",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "var(--savedDropDownTextColor) !important",
                        "&:hover": {
                          backgroundColor:
                            "var(--primaryButtonTextColor) !important",
                          color: "var(--commonContainerBackground) !important",
                        },
                      },
                    },
                  },
                }}
              >
                {filteredItems.map((item, index) =>
                  item?.name === "Link another account" ? (
                    <MenuItem key={index} value={item.value} disabled>
                      {item.name}
                    </MenuItem>
                  ) : (
                    <MenuItem
                      key={index}
                      value={item.value}
                      onClick={(e) => {
                        handleLinkedAccountSelectClick(e, item?.value);
                        setOpenDropdown(false);
                      }}
                    >
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      {item.name}
                    </MenuItem>
                  ),
                )}
              </Select>

              <div className="refer-a-friend-wrapper ">
                <button
                  className={`refer-a-friend-btn cursor-ptr active`}
                  value={"Refer a friend"}
                  onClick={handleReferAfriendClick}
                >
                  Refer a friend ?
                </button>
              </div>
            </div>
            <AddedAcountsDetails
              open={open}
              setOpen={setOpen}
              itemValue={itemValue}
              handleRefresh={handleRefresh}
            />
            <ReferAFriend
              referFriendOpen={referFriendOpen}
              setReferFriedOpen={setReferFriedOpen}
              referralCode={referralCode}
              menuData={menuData}
            />
            {showUnlinkPopup && (
              <AddedAcountsDetails
                setShowUnlinkPopup={setShowUnlinkPopup}
                showUnlinkPopup={showUnlinkPopup}
                unlinkAccount={unlinkAccount}
                handleUnlinkAccount={handleUnlinkAccount}
              />
            )}
            {showDeletePopup && (
              <AddedAcountsDetails
                setShowDeletePopup={setShowDeletePopup}
                showDeletePopup={showDeletePopup}
                handleDeleteAccount={handleDeleteAccount}
              />
            )}

            {showChangePasswordPopup && (
              <AddedAcountsDetails
                showChangePasswordPopup={showChangePasswordPopup}
                setShowChangePasswordPopup={setShowChangePasswordPopup}
                userEmail={email?.email}
                handleRefresh={handleRefresh}
              />
            )}
          </div>
          <div className="delete-change-password-wrapper">
            {String(userData?.primary_institution_key || "medsy").trim().toLowerCase() === "medsy" ? (
            <span
              className="delete-btn cursor-ptr"
              onClick={() => setShowDeletePopup(true)}
            >
              Delete Account
            </span>
            ) : null}

            <span
              className="change-password-btn cursor-ptr"
              onClick={() => setShowChangePasswordPopup(true)}
            >
              Change Password
            </span>
          </div>
        </div>
      </div>
      <div className="theme-switch">
        <div className="theme d-flex-jb">
          <label>Theme</label>
          {/* <Select
            value={theme}
            onChange={toggleTheme}
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            // IconComponent={() => (
            //   <Image src={dropDownIcon} alt='Dropdown' width={24} height={24} />
            // )}
            MenuProps={{
              PaperProps: {
                sx: {
                  "& .MuiMenuItem-root": {
                    backgroundColor: "var(--commonContainerBackground)",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "var(--savedDropDownTextColor) !important",
                    "&:hover": {
                      backgroundColor:
                        "var(--primaryButtonTextColor) !important",
                      color: "var(--commonContainerBackground) !important",
                    },
                    "&.Mui-selected": {
                      backgroundColor:
                        "var(--primaryButtonTextColor) !important",
                      color: "var(--commonContainerBackground) !important",
                      "&:hover": {
                        backgroundColor:
                          "var(--primaryButtonTextColor) !important",
                      },
                    },
                  },
                },
              },
            }}>
            <MenuItem value={null}>System Default</MenuItem>
            <MenuItem value="dark">Dark</MenuItem>
            <MenuItem value="light">Light</MenuItem>
          </Select> */}
          <Select
            value={theme || "system"}
            onChange={(e) => toggleTheme(e.target.value)}
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            MenuProps={{
              PaperProps: {
                sx: {
                  "& .MuiMenuItem-root": {
                    backgroundColor: "var(--commonContainerBackground)",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "var(--savedDropDownTextColor) !important",
                    "&:hover": {
                      backgroundColor:
                        "var(--primaryButtonTextColor) !important",
                      color: "var(--commonContainerBackground) !important",
                    },
                    "&.Mui-selected": {
                      backgroundColor:
                        "var(--primaryButtonTextColor) !important",
                      color: "var(--commonContainerBackground) !important",
                      "&:hover": {
                        backgroundColor:
                          "var(--primaryButtonTextColor) !important",
                      },
                    },
                  },
                },
              },
            }}
          >
            <MenuItem value="system">System Default</MenuItem>
            <MenuItem value="light">Light</MenuItem>
            {/* <MenuItem value="dark">Dark</MenuItem> */}
          </Select>
        </div>
      </div>
      {showLoader && <Loader />}
    </div>
  );
};

export default AccountPreference;
