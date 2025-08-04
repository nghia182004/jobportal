import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate, useParams } from "react-router-dom";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { format } from "date-fns";
import Box from "@/components/ui-reusable/box";
import CustomBreadCrumb from "@/components/ui-reusable/custom-bread-crumb";
import { DataTable } from "@/components/ui-reusable/data-table";
import { columns } from "./components/columns";

JobApplicantsDetailPage.propTypes = {};

function JobApplicantsDetailPage(props) {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [usersInfo, setUsersInfo] = useState([]);
  const axiosPrivate = useAxiosPrivate();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [refreshCount, setRefreshCount] = useState(0);

  const [filteredUserInfo, setFilteredUserInfo] = useState([]);

  // Create a combined loading state
  const [apiStates, setApiStates] = useState({
    jobsLoaded: false,
    userInfoLoaded: false,
    jobLoaded: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    const fetchJob = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/jobs/${jobId}`, {
          signal: controller.signal,
        });
        setJob(response.data);
        setApiStates((prev) => ({ ...prev, jobLoaded: true }));
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/jobs", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setApiStates((prev) => ({ ...prev, jobLoaded: true }));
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
    let isMounted = true;
    const fetchUsersInfo = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/users`, {
          signal: controller.signal,
        });
        setUsersInfo(response.data);
        setApiStates((prev) => ({ ...prev, userInfoLoaded: true }));
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/jobs", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setApiStates((prev) => ({ ...prev, userInfoLoaded: true }));
        }
      }
    };

    fetchUsersInfo();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [jobId, refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/jobs`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setJobs(response.data || []);
          setApiStates((prev) => ({ ...prev, jobsLoaded: true }));
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/jobs", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
          setApiStates((prev) => ({ ...prev, jobsLoaded: true }));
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
    if (
      apiStates.userInfoLoaded &&
      apiStates.jobsLoaded &&
      apiStates.jobLoaded
    ) {
      const filtered = usersInfo.filter((userInfo) =>
        userInfo.appliedJobs.some(
          (appliedJob) => Number(appliedJob.jobId) === Number(jobId)
        )
      );

      setFilteredUserInfo(filtered);
    }
  }, [
    apiStates.userInfoLoaded,
    apiStates.jobsLoaded,
    apiStates.jobLoaded,
    job,
    jobs,
    usersInfo,
  ]);

  const formattedUserInfo = filteredUserInfo.map((userInfo) => ({
    id: userInfo.id,
    username: userInfo.username ? userInfo.username : "",
    gmail: userInfo.gmail ? userInfo.gmail : "",
    contact: userInfo.contact ? userInfo.contact : "",
    appliedAt: userInfo.appliedJobs.find(
      (job) => Number(job.jobId) === Number(jobId)
    )?.appliedAt
      ? format(
          new Date(
            userInfo.appliedJobs.find(
              (job) => Number(job.jobId) === Number(jobId)
            )?.appliedAt ?? ""
          ),
          "MMM do, yyyy"
        ) // Fixed date parsing
      : "N/A",

    resume:
      userInfo.resumes.find(
        (res) => Number(res.id) === Number(userInfo.activeResumeId)
      )?.url ?? "",
    resumeName:
      userInfo.resumes.find(
        (res) => Number(res.id) === Number(userInfo.activeResumeId)
      )?.name ?? "",
  }));

  console.log(formattedUserInfo);

  return (
    <div className="flex-col p-4 md:p-8 items-center justify-center flex">
      <Box>
        <CustomBreadCrumb
          breadCrumbPage="Applicants"
          breadCrumbItem={[
            { link: `/admin/jobs`, label: "Jobs" },
            { link: `/admin/jobs`, label: `${job ? job.title : ""}` },
          ]}
        ></CustomBreadCrumb>
      </Box>
      <div className="mt-6 w-full">
        <DataTable
          columns={columns}
          data={formattedUserInfo}
          searchKey="username"
        ></DataTable>
      </div>
    </div>
  );
}

export default JobApplicantsDetailPage;
