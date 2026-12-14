"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import "../../css-styles/css/app.css";

const getFullscreenElement = () =>
  typeof document === "undefined"
    ? null
    : document.fullscreenElement || document.webkitFullscreenElement || null;

const NewHeader = ({ title: titleProp, onOpenSidebar, showFullscreenButton = false }) => {
  const pathname = usePathname();
  const [searchText, setSearchText] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!showFullscreenButton) return undefined;
    const sync = () => setIsFullscreen(Boolean(getFullscreenElement()));
    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, [showFullscreenButton]);

  const toggleFullscreen = async () => {
    try {
      if (getFullscreenElement()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) await exit.call(document);
      } else {
        const root = document.documentElement;
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (request) await request.call(root);
      }
    } catch {
      // Browser may reject the fullscreen request; keep the page usable.
    }
  };
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  useEffect(() => {
    const update = (event) => setSidebarExpanded(!event.detail.collapsed);
    const sidebar = document.querySelector('.vx-sidebar-shell');
    if (sidebar) setSidebarExpanded(!sidebar.classList.contains('is-collapsed'));
    window.addEventListener('vx-sidebar-collapsed', update);
    return () => window.removeEventListener('vx-sidebar-collapsed', update);
  }, []);

  const title = useMemo(() => {
    if (titleProp) return titleProp;
    const pathnames = pathname?.split("/").filter(Boolean) || [];
    const currentRoute = pathnames[1] || "dashboard";
    if (currentRoute === "dashboard") return "Dashboard";
    return currentRoute
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }, [pathname, titleProp]);

  return (
    <header className="new-navbar">
      <div className="new-navbar-left">
        <button
          type="button"
          className="student-sidebar-toggle"
          onClick={() => window.dispatchEvent(new Event('vx-sidebar-toggle'))}
          aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={sidebarExpanded}
          aria-controls="student-navigation-sidebar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18" />
            <path d={sidebarExpanded ? 'm16 9-3 3 3 3' : 'm13 9 3 3-3 3'} />
          </svg>
        </button>
        <button
          type="button"
          className="new-navbar-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
        >
          <span />
          <span />
          <span />
        </button>
        <div className="new-navbar-title">{title}</div>
      </div>

      <div className="new-navbar-actions">
        {showFullscreenButton ? (
          <button
            type="button"
            className="new-navbar-fullscreen-btn"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            title={isFullscreen ? "Exit Full Screen" : "Full Screen"}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" />
              ) : (
                <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" />
              )}
            </svg>
            <span>{isFullscreen ? "Exit Full Screen" : "Full Screen"}</span>
          </button>
        ) : null}
        <div className="new-navbar-search">
          <Image
            src="/assests/svg/searchIcon.svg"
            alt="Search"
            width={16}
            height={16}
          />
          <input
            type="text"
            placeholder="Search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>
      </div>
    </header>
  );
};

export default NewHeader;
