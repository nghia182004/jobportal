import React from "react";
import PropTypes from "prop-types";
import NavbarRoutes from "./navbarroutes";
import MoblieSideBar from "./mobliesidebar";

Navbar.propTypes = {};

function Navbar(props) {
  return (
    <div className="p-4 border-b h-full flex items-center bg-white shadow-sn">
      <MoblieSideBar></MoblieSideBar>
      <NavbarRoutes></NavbarRoutes>
    </div>
  );
}

export default Navbar;
