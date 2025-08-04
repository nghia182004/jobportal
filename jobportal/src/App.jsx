import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Register from "./routes/auth-register/Register";
import Home from "./routes/dashbroad/Home/Home";

import Login from "./routes/auth-register/Login";
import Layout from "./routes/auth-register/Layout";
import LinkPage from "./routes/auth-register/LinkPage";
import Unauthorized from "./routes/auth-register/Unauthorized";
import Missing from "./routes/auth-register/Missing";
import RequireAuth from "./routes/auth-register/RequireAuth";
import PersistLogin from "./routes/auth-register/PersistLogin";

import ToastProvider from "./providers/toast";
import Jobcreate from "./routes/admin/Jobs/jobcreate";
import JobsDetailPageOverview from "./routes/admin/Jobs/jobdetail";
import JobsPageOverview from "./routes/admin/Jobs/jobs";
import CompanyPageOverview from "./routes/admin/Company/Company";
import Companycreate from "./routes/admin/Company/Companycreate";
import CompanyDetailPageOverview from "./routes/admin/Company/CompanyDetail";
import SearchPageOverView from "./routes/dashbroad/Search/searchPage";
import ProfilePageOverView from "./routes/dashbroad/Profile/profilePage";
import SearchJobDetailPage from "./routes/dashbroad/Search/searchJobDetailPage";
import UserCompanyPage from "./routes/dashbroad/Company/userCompanyPage";
import JobApplicantsPage from "./routes/admin/Applicants/jobApplicantsPage";
import SavedJobsPage from "./routes/dashbroad/Saved-jobs/SavedJobsPage";
import AnalyticsPage from "./routes/admin/Analytics/analyticsPage";

const ROLES = {
  User: "User",
  Admin: "Admin",
};
function App() {
  return (
    <>
      <ToastProvider />
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* public routes*/}
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="linkpage" element={<LinkPage />} />
          <Route path="unauthorized" element={<Unauthorized />} />

          {/* protected routes*/}
          <Route element={<PersistLogin />}>
            <Route element={<RequireAuth allowRoles={[ROLES.User]} />}>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<SearchPageOverView />} />
              <Route path="/user" element={<ProfilePageOverView />} />

              <Route
                path="search/job/:jobId"
                element={<SearchJobDetailPage />}
              />
              <Route path="company/:companyId" element={<UserCompanyPage />} />
              <Route path="/saved-jobs" element={<SavedJobsPage />} />
            </Route>

            <Route element={<RequireAuth allowRoles={[ROLES.Admin]} />}>
              <Route path="admin/jobs" element={<JobsPageOverview />} />
              <Route path="admin/create" element={<Jobcreate />} />
              <Route
                path="/admin/jobs/:jobId"
                element={<JobsDetailPageOverview />}
              />
              <Route path="admin/companies" element={<CompanyPageOverview />} />
              <Route
                path="admin/companies/create"
                element={<Companycreate />}
              />
              <Route
                path="/admin/companies/:companyId"
                element={<CompanyDetailPageOverview />}
              />
              <Route
                path="/admin/jobs/:jobId/applicants/"
                element={<JobApplicantsPage />}
              />

              <Route path="/admin/analytics" element={<AnalyticsPage />} />
            </Route>
          </Route>
          {/* catch all routes*/}
          <Route path="*" element={<Missing />} />
        </Route>
      </Routes>
    </>

    // <Router>
    //   <Routes>
    //     {/* Protected Dashboard (Home) */}
    //     <Route
    //       path="/"
    //       element={
    //         <AuthChecker>
    //           <Home />
    //         </AuthChecker>
    //       }
    //     />
    //     <Route path="/admin/jobs" element={<JobsPageOverview />} />
    //     <Route path="/admin/create" element={<Jobcreate />} />

    //     {/* Public Auth Routes */}
    //     <Route path="/sign-in" element={<SignInPage />} />
    //     <Route path="/sign-up" element={<SignUpPage />} />
    //   </Routes>
    // </Router>
  );
}

export default App;
