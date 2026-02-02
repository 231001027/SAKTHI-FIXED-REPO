import React from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";

const MainLayout = ({ children }) => {
  const location = useLocation();
  const isEOHSPage = location.pathname.startsWith('/eohs');

  return (
    <>
      {!isEOHSPage && <Navbar />}
      {children}
    </>
  );
};

export default MainLayout;
