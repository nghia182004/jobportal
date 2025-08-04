import { Link } from "react-router-dom";
import styles from "./public.module.css";
const LinkPage = () => {
  return (
    <section className={styles.container}>
      <h1>Links</h1>
      <br />
      <h2>Public</h2>
      <Link to="/login">Login</Link>
      <Link to="/register">Register</Link>
      <br />
      <h2>Private</h2>
      <Link to="/">Home</Link>

      <Link to="/admin/jobs">Admin Page</Link>
    </section>
  );
};

export default LinkPage;
