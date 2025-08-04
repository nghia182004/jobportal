import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  faCheck,
  faTimes,
  faInfoCircle,
  faC,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./public.module.css";
import axios from "@/api/axios";

import { Link, useNavigate, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
Login.propTypes = {};
const LOGIN_URL = "/auth";
function Login(props) {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from.pathname || "/";
  const userRef = useRef();
  const errRef = useRef();

  const [user, setUser] = useState("");
  const [pwd, setPwd] = useState("");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    setErrMsg("");
  }, [user, pwd]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        LOGIN_URL,
        JSON.stringify({ user, pwd }),
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      console.log(JSON.stringify(response?.data));
      const accessToken = response?.data?.accessToken;
      const roles = response?.data?.roles;
      console.log("Full Response:", response.data);
      setAuth({ user, pwd, roles, accessToken });
      setUser("");
      setPwd("");
      navigate(from, { replace: true });
    } catch (err) {
      if (!err?.response) {
        setErrMsg("No Server Response");
      } else if (err.response?.status === 400) {
        setErrMsg("Missing User or Password");
      } else if (err.response?.status === 401) {
        setErrMsg("Unauthorized");
      } else {
        setErrMsg("Login Failed");
      }
    }
    errRef.current.focus();
  };

  return (
    <>
      <section className={styles.container}>
        <p
          ref={errRef}
          className={errMsg ? "errmsg" : "offscreen"}
          aria-live="assertive"
        >
          {errMsg}
        </p>
        <h1 style={{ color: "white", fontSize: "30px" }}>Login</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="username" className={styles.formLabel}>
            Username
          </label>
          <input
            type="text"
            id="username"
            ref={userRef}
            autoComplete="off"
            onChange={(e) => setUser(e.target.value)}
            value={user}
            required
            className={styles.formInput}
          />
          <label htmlFor="password" className={styles.formLabel}>
            Password:
          </label>
          <input
            type="password"
            id="password"
            onChange={(e) => setPwd(e.target.value)}
            value={pwd}
            required
            className={styles.formInput}
          />
          <button type="submit" className={styles.formButton}>
            Sign In
          </button>
        </form>
        <p style={{ color: "white", fontSize: "20px" }}>
          Need another Account?
          <br />
          <span className="line">
            <Link
              to="/register"
              style={{
                borderBottom: "1px solid white",
                fontSize: "16px",
                color: "white",
              }}
            >
              Sign Up
            </Link>
          </span>
        </p>
      </section>
    </>
  );
}

export default Login;
