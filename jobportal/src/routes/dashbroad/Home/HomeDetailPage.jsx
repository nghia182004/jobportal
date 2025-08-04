import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { Link, useNavigate } from "react-router-dom";
import Box from "@/components/ui-reusable/box";
import HomeSearchContainer from "@/components/ui/home-search-container";
import HomeSreenCategoriesContainer from "@/components/ui/home-screen-categories-container";
import HomeCompaniesList from "@/components/ui/home-companies-list";
import RecommendedJobsList from "@/components/ui/recommended-jobs-list";
import { Button } from "@/components/ui-reusable/button";
import { Footer } from "@/components/ui-reusable/footer";

HomeDetailPage.propTypes = {};

function HomeDetailPage(props) {
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  const handleJobSave = () => {
    setRefreshCount((prev) => prev + 1);
  };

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

  useEffect(() => {
    const controller = new AbortController();
    const fetchCategory = async () => {
      try {
        const response = await axiosPrivate.get(`/users/category`, {
          signal: controller.signal,
        });
        setCategories(response.data);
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

    fetchCategory();
    return () => controller.abort();
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchCompanies = async () => {
      try {
        const response = await axiosPrivate.get(`/users/companies`, {
          signal: controller.signal,
        });
        setCompanies(response.data);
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

    fetchCompanies();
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
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/", { replace: true });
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

  if (!userId || !jobs || !companies || !categories)
    return <div> Loading...</div>;

  return (
    <div className="flex-col py-6 px-4 space-y-24">
      <Box className="flex-col justify-center w-full space-y-4 mt-12">
        <h2 className="text-2xl md:text-4xl font-sans font-bold tracking-wide text-neutral-600">
          Find your dream Job now
        </h2>

        <p className="text-2xl text-muted-foreground">
          {jobs.length} + jobs for you to explore
        </p>
      </Box>
      <HomeSearchContainer></HomeSearchContainer>
      <Box className="relative overflow-hidden h-100 justify-center rounded-lg mt-12">
        <img
          src="../../../../../img/4236127.jpg"
          alt="home banner"
          className="object-cover w-full h-full"
        ></img>
      </Box>
      <HomeSreenCategoriesContainer
        categories={categories}
      ></HomeSreenCategoriesContainer>

      <HomeCompaniesList companies={companies}></HomeCompaniesList>
      {/* RecommendedJobsList recommendation system */}

      <RecommendedJobsList
        jobs={jobs.slice(0, 6)}
        userId={userId}
        onJobSave={handleJobSave}
      ></RecommendedJobsList>

      <Footer></Footer>
    </div>
  );
}

export default HomeDetailPage;
