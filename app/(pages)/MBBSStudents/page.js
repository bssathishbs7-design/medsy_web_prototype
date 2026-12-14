"use client";

import { useTheme, useMediaQuery } from "@mui/material";
import DesktopMarketingPage from "./DesktopMarketingPage";
import MobileMarketingPage from "./mobilePage";

const MarketingPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  // md = 900px default

  return isMobile ? <MobileMarketingPage /> : <DesktopMarketingPage />;
};

export default MarketingPage;
