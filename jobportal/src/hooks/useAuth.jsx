import React, { useContext } from "react";
import PropTypes from "prop-types";
import AuthContext from "@/context/AuthProvider";

const useAuth = () => {
  return useContext(AuthContext);
};

export default useAuth;
