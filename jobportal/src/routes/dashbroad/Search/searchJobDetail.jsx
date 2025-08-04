import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate, useParams } from "react-router-dom";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import SearchJobDetailPageContent from "./searchJobDetailPageContent";
import { Separator } from "@/components/ui-reusable/separator";
import { filter } from "lodash";
import Box from "@/components/ui-reusable/box";
import PageContent from "./PageContent";

SearchJobDetail.propTypes = {};

function SearchJobDetail(props) {
  const { jobId } = useParams();
  const axiosPrivate = useAxiosPrivate();
  const [job, setJob] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const navigate = useNavigate();
  const [refreshCount, setRefreshCount] = useState(0);
  const handleRefresh = () => {
    setRefreshCount((prev) => prev + 1);
  };
  const [filteredJobs, setFilteredJobs] = useState([]);

  // Create a combined loading state
  const [apiStates, setApiStates] = useState({
    jobLoaded: false,
    jobsLoaded: false,
    userInfoLoaded: false,
    userLoaded: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    const fetchJob = async () => {
      try {
        const response = await axiosPrivate.get(`/users/job/${jobId}`, {
          signal: controller.signal,
        });

        setJob(response.data);
        setApiStates((prev) => ({ ...prev, jobLoaded: true }));
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/search", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setApiStates((prev) => ({ ...prev, jobLoaded: true }));
          setLoading(false);
        }
      }
    };

    fetchJob();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [jobId, refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUserInfo = async () => {
      try {
        const response = await axiosPrivate.get(`/users/user/info`, {
          signal: controller.signal,
        });
        setUserInfo(response.data);
        setApiStates((prev) => ({ ...prev, userInfoLoaded: true }));
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setApiStates((prev) => ({ ...prev, userInfoLoaded: true }));
          setLoading(false);
        }
      }
    };

    fetchUserInfo();

    return () => controller.abort();
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchUser = async () => {
      try {
        const response = await axiosPrivate.get(`/users/user`, {
          signal: controller.signal,
        });
        setUserId(response.data);
        setApiStates((prev) => ({ ...prev, userLoaded: true }));
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setApiStates((prev) => ({ ...prev, userLoaded: true }));
          setLoading(false);
        }
      }
    };

    fetchUser();
    return () => controller.abort();
  }, [refreshCount]);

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
          setApiStates((prev) => ({ ...prev, jobsLoaded: true }));
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/search", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setApiStates((prev) => ({ ...prev, jobsLoaded: true }));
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
    if (apiStates.jobLoaded && apiStates.jobsLoaded && job && jobs.length > 0) {
      const filtered = jobs.filter(
        (j) =>
          j.id !== job?.id && Number(j.categoryId) === Number(job?.categoryId)
      );
      setFilteredJobs(filtered);
    }
  }, [apiStates.jobLoaded, apiStates.jobsLoaded, job, jobs]);

  if (!apiStates.jobLoaded || !apiStates.jobsLoaded) {
    return <div>Loading job details...</div>;
  }
  return (
    <div className="flex-col p-4 md:p-8">
      <SearchJobDetailPageContent
        job={job}
        userInfo={userInfo || { resumes: [] }}
        jobId={jobId}
        onSuccess={() => setRefreshCount((prev) => prev + 1)}
      ></SearchJobDetailPageContent>
      {filteredJobs && filteredJobs?.length > 0 && (
        <>
          <Separator className="bg-black"></Separator>
          <Box className="flex-col my-4 items-start justify-start px-4 gap-2">
            <h2 className="text-lg font-semibold ">Related Jobs: </h2>
          </Box>

          <PageContent
            jobs={filteredJobs}
            userId={userId}
            onJobSave={handleRefresh}
          />
        </>
      )}
    </div>
  );
}

export default SearchJobDetail;
