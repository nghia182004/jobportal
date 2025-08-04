import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import Box from "@/components/ui-reusable/box";
import CustomBreadCrumb from "@/components/ui-reusable/custom-bread-crumb";
import SearchContainer from "@/components/ui-search/searchContainer";
import PageContent from "../Search/PageContent";

SavedJobsDetailPage.propTypes = {
  searchParams: PropTypes.shape({
    title: PropTypes.string,
    categoryId: PropTypes.string,
    createAtFilter: PropTypes.string,
    shiftTiming: PropTypes.string,
    workMode: PropTypes.string,
    yearsOfExperience: PropTypes.string,
  }),
};

function SavedJobsDetailPage(props) {
  const { searchParams } = props;
  const [jobs, setJobs] = useState([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);

  const handleJobSave = () => {
    // Trigger refresh of jobs list
    setRefreshCount((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        const searchParams = new URLSearchParams(location.search);
        const params = {
          title: searchParams.get("title"),
          categoryId: searchParams.get("categoryId"),
          createAtFilter: searchParams.get("createAtFilter"),
          shiftTiming: searchParams.get("shiftTiming"),
          workMode: searchParams.get("workMode"),
          yearsOfExperience: searchParams.get("yearsOfExperience"),
        };

        const response = await axiosPrivate.get(`/users/jobs`, {
          params: {
            ...params,
            savedJobs: "true",
          },
          signal: controller.signal,
        });

        if (isMounted) {
          setJobs(response.data || []);
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/saved-jobs", { replace: true });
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
  }, [refreshCount, location.search, userId]); // Add location.search to dependencies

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

  if (!userId || !jobs) return <div> Loading...</div>;

  return (
    <div className="flex-col">
      <Box className="mt-4 items-center justify-start gap-2 mb-4 px-2">
        <CustomBreadCrumb breadCrumbPage="Saved Jobs"></CustomBreadCrumb>
      </Box>

      <Box className="w-full h-44 bg-purple-600/20 justify-center">
        <h2 className="font-sans uppercase text-3xl tracking-wider font-bold">
          Saved Jobs
        </h2>
      </Box>

      <div className="px-6 pt-6 md:mb-0">
        <SearchContainer></SearchContainer>
      </div>

      <div className="p-4">
        <PageContent
          jobs={jobs}
          userId={userId}
          onJobSave={handleJobSave}
        ></PageContent>
      </div>
    </div>
  );
}

export default SavedJobsDetailPage;
