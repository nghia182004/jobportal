import React from "react";
import PropTypes from "prop-types";
import { Outlet } from "react-router-dom";

Layout.propTypes = {};

function Layout(props) {
  return (
    <main className="App">
      <Outlet />
    </main>
  );
}

export default Layout;
