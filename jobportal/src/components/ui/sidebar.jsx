import React from "react";
import PropTypes from "prop-types";
import Logo from "./logo";
import SidebarRoutes from "./sidebarroutes";

Sidebar.propTypes = {};

function Sidebar(props) {
  return (
    <div className="h-full border-r flex flex-col overflow-y-auto bg-white">
      <div className="p-6">
        <Logo />
      </div>
      <div className="flex flex-col w-full">
        <SidebarRoutes />
      </div>
    </div>
  );
}

export default Sidebar;
