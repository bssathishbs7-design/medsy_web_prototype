"use client";

import dynamic from "next/dynamic";
const Navbar = dynamic(() => import("./navbar"), { ssr: false });
const Drawer = dynamic(() => import("@mui/material/Drawer"), { ssr: false });
import "../styles/scss/components/mobNavbarDrawer.scss";

const MobNavbarDrawer = ({ open, onClose, setburgerState }) => {
  return (
    <>
      <div className="mob-navbar">
        {open && (
          <Drawer open={open} onClose={onClose}>
            <Navbar burgerState={open} setburgerState={setburgerState} />
          </Drawer>
        )}
      </div>
    </>
  );
};

export default MobNavbarDrawer;
