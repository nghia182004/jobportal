import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate, useParams } from "react-router-dom";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import Box from "@/components/ui-reusable/box";
import CustomBreadCrumb from "@/components/ui-reusable/custom-bread-crumb";
import UserCompanyDetailContentPage from "./components/user-company-detail-content-page";
import { File } from "lucide-react";

UserCompanyDetailPage.propTypes = {};

function UserCompanyDetailPage(props) {
  const { companyId } = useParams();
  const [company, setCompany] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [jobsByCompany, setJobsByCompany] = useState([]);
  const [userId, setUserId] = useState(null);
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();

  const [refreshCount, setRefreshCount] = useState(0);
  const handleRefresh = () => {
    setRefreshCount((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchJobsByCompany = async () => {
      try {
        const response = await axiosPrivate.get(
          `/users/jobsbycompany/${companyId}`,
          {
            signal: controller.signal,
          }
        );
        setJobsByCompany(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/search", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJobsByCompany();
    return () => controller.abort();
  }, [refreshCount, companyId]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchCompany = async () => {
      try {
        const response = await axiosPrivate.get(`/users/company/${companyId}`, {
          signal: controller.signal,
        });
        setCompany(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/search", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCompany();
    return () => controller.abort();
  }, [refreshCount, companyId]);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        const response = await axiosPrivate.get(`/users/jobs`, {
          signal: controller.signal,
        });

        if (isMounted) {
          setJobs(response.data);
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/search", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJobs();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUser = async () => {
      try {
        const response = await axiosPrivate.get(`/users/user`, {
          signal: controller.signal,
        });
        setUserId(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUser();
    return () => controller.abort();
  }, [refreshCount]);

  if (loading || !company || !jobs || !userId || !jobsByCompany)
    return <div>Loading...</div>;

  return (
    <div className="flex-col">
      <Box className="mt-4 items-center justify-start gap-2 mb-4 px-2">
        <CustomBreadCrumb
          breadCrumbItem={[{ label: "Search", link: "/search" }]}
          breadCrumbPage={company?.name !== undefined ? company.name : ""}
        />
      </Box>

      {/* company img */}
      {company?.coverImage ? (
        <div className="w-full flex items-center justify-center overflow-hidden relative h-80 -z-10">
          <img
            alt={company?.name}
            src={company?.coverImage}
            className="w-full h-full object-cover"
          ></img>
        </div>
      ) : (
        <div className="w-full flex items-center justify-center overflow-hidden relative h-80 -z-10">
          <File></File>
        </div>
      )}

      {/* company details */}
      <UserCompanyDetailContentPage
        userId={userId}
        jobs={jobs}
        company={company}
        jobsByCompany={jobsByCompany}
        onSuccess={handleRefresh}
      ></UserCompanyDetailContentPage>
    </div>
  );
}

export default UserCompanyDetailPage;
