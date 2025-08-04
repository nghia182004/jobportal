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
import axios, { axiosPrivate } from "@/api/axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
Register.propTypes = {};
const USER_REGEX = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
const REGISTER_URL = "/register";
function Register(props) {
  const userRef = useRef();
  const errRef = useRef();

  const [user, setUser] = useState("");
  const [validName, setValidName] = useState(false);
  const [userFocus, setUserFocus] = useState(false);

  const [pwd, setPwd] = useState("");
  const [validPwd, setValidPwd] = useState(false);
  const [pwdFocus, setPwdFocus] = useState(false);

  const [userrole, setUserrole] = useState("");

  const [adminrole, setAdminrole] = useState("");

  const [matchPwd, setMatchPwd] = useState("");
  const [validMatch, setValidMatch] = useState(false);
  const [matchFocus, setMatchFocus] = useState(false);

  const [errMsg, setErrMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const isRoleSelected = userrole || adminrole;

  useEffect(() => {
    userRef.current.focus();
  }, []);

  useEffect(() => {
    const result = USER_REGEX.test(user);
    console.log(result);
    console.log(user);
    setValidName(result);
  }, [user]);

  useEffect(() => {
    setValidPwd(PWD_REGEX.test(pwd));
    setValidMatch(pwd === matchPwd);
  }, [pwd, matchPwd]);

  useEffect(() => {
    setErrMsg("");
  }, [user, pwd, matchPwd]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v1 = USER_REGEX.test(user);
    const v2 = PWD_REGEX.test(pwd);
    if (!v1 || !v2) {
      setErrMsg("Invalid Entry");
      return;
    }
    try {
      const response = await axios.post(
        REGISTER_URL,
        JSON.stringify({
          user,
          pwd,
          userrole,
          adminrole,
        }),
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      console.log(response.data);
      console.log(response.accessToken);
      console.log(JSON.stringify(response));
      setSuccess(true);
      //clear input fields
    } catch (err) {
      if (!err?.response) {
        setErrMsg("No server response");
      } else if (err.response?.status === 409) {
        setErrMsg("Username Taken");
      } else {
        setErrMsg("Registration Failed");
      }
      errRef.current.focus();
    }
  };

  return (
    <>
      {success ? (
        <section className={styles.container}>
          <h1 style={{ color: "white", fontSize: "30px" }}>Success!</h1>
          <p>
            <Link
              to="/login"
              style={{
                borderBottom: "1px solid white",
                color: "white",
                fontSize: "23px",
              }}
            >
              Sign In
            </Link>
          </p>
        </section>
      ) : (
        <section className={styles.container}>
          <p
            style={{ color: "white" }}
            ref={errRef}
            className={errMsg ? "errmsg" : "offscreen"}
            aria-live="assertive"
          >
            {errMsg}
          </p>
          <h1 style={{ color: "white", fontSize: "30px" }}>Register</h1>
          <form className={styles.form} onSubmit={handleSubmit}>
            <label htmlFor="username" className={styles.formLabel}>
              Username:
              <FontAwesomeIcon
                icon={faCheck}
                className={validName ? "valid" : "hide"}
              />
              <FontAwesomeIcon
                icon={faTimes}
                className={validName || !user ? "hide" : "invalid"}
              />
            </label>
            <input
              type="text"
              id="username"
              ref={userRef}
              autoComplete="off"
              onChange={(e) => setUser(e.target.value)}
              value={user}
              required
              aria-invalid={validName ? "false" : "true"}
              aria-describedby="uidnote"
              onFocus={() => setUserFocus(true)}
              onBlur={() => setUserFocus(false)}
              className={styles.formInput}
            />
            <p
              id="uidnote"
              className={
                userFocus && user && !validName ? "instructions" : "offscreen"
              }
              style={{ color: "white" }}
            >
              <FontAwesomeIcon
                icon={faInfoCircle}
                style={{ paddingRight: "5px" }}
              />
              4 to 24 characters.
              <br />
              Must begin with a letter.
              <br />
              Letters, numbers, underscores, hyphens allowed.
            </p>
            <label htmlFor="password" className={styles.formLabel}>
              Password:
              <FontAwesomeIcon
                icon={faCheck}
                className={validPwd ? "valid" : "hide"}
                style={{ paddingRight: "5px" }}
              />
              <FontAwesomeIcon
                icon={faTimes}
                className={validPwd || !pwd ? "hide" : "invalid"}
                style={{ paddingRight: "5px" }}
              />
            </label>
            <input
              type="password"
              id="password"
              onChange={(e) => setPwd(e.target.value)}
              value={pwd}
              required
              aria-invalid={validPwd ? "false" : "true"}
              aria-describedby="pwdnote"
              onFocus={() => setPwdFocus(true)}
              onBlur={() => setPwdFocus(false)}
              className={styles.formInput}
            />
            <p
              id="pwdnote"
              className={pwdFocus && !validPwd ? "instructions" : "offscreen"}
              style={{ color: "white" }}
            >
              <FontAwesomeIcon
                icon={faInfoCircle}
                style={{ paddingRight: "5px" }}
              />
              8 to 24 characters.
              <br />
              Must include uppercase and lowercase letters, a number and a
              special character.
              <br />
              Allowed special characters:{" "}
              <span aria-label="exclamation mark">!</span>{" "}
              <span aria-label="at symbol">@</span>{" "}
              <span aria-label="hashtag">#</span>{" "}
              <span aria-label="dollar sign">$</span>{" "}
              <span aria-label="percent">%</span>
            </p>
            <label htmlFor="confirm_pwd" className={styles.formLabel}>
              Confirm Password:
              <FontAwesomeIcon
                icon={faCheck}
                className={validMatch && matchPwd ? "valid" : "hide"}
              />
              <FontAwesomeIcon
                icon={faTimes}
                className={validMatch || !matchPwd ? "hide" : "invalid"}
              />
            </label>
            <input
              type="password"
              id="confirm_pwd"
              onChange={(e) => setMatchPwd(e.target.value)}
              value={matchPwd}
              required
              aria-invalid={validMatch ? "false" : "true"}
              aria-describedby="confirmnote"
              onFocus={() => setMatchFocus(true)}
              onBlur={() => setMatchFocus(false)}
              className={styles.formInput}
            />
            <p
              id="confirmnote"
              className={
                matchFocus && !validMatch ? "instructions" : "offscreen"
              }
              style={{ color: "white" }}
            >
              <FontAwesomeIcon
                icon={faInfoCircle}
                style={{ paddingRight: "5px" }}
              />
              Must match the first password input field.
            </p>
            <h1 style={{ color: "white", fontSize: "22px" }}>Who are you?</h1>
            <div>
              <label style={{ color: "white" }}>
                <input
                  type="checkbox"
                  value="2001"
                  checked={userrole === "2001"}
                  onChange={(e) =>
                    setUserrole(e.target.checked ? "2001" : null)
                  }
                />
                Register as Applicant
              </label>
              <br />
              <label style={{ color: "white" }}>
                <input
                  type="checkbox"
                  value="5001"
                  checked={adminrole === "5001"}
                  onChange={(e) =>
                    setAdminrole(e.target.checked ? "5001" : null)
                  }
                />
                Register as Recuiter
              </label>
            </div>
            <button
              type="submit"
              disabled={
                !validName || !validPwd || !validMatch || !isRoleSelected
              }
              className={styles.formButton}
            >
              Sign Up
            </button>
          </form>
          <p style={{ color: "white", fontSize: "20px" }}>
            Already registered?
            <br />
            <span className="line">
              <Link
                to="/login"
                style={{
                  borderBottom: "1px solid white",
                  color: "white",
                  fontSize: "16px",
                }}
              >
                Sign In
              </Link>
            </span>
          </p>
        </section>
      )}
    </>
  );
}

export default Register;
