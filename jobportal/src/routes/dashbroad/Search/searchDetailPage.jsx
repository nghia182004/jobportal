import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import SearchContainer from "@/components/ui-search/searchContainer";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useNavigate, useParams } from "react-router-dom";
import CategoriesList from "./components/categories-list";
import PageContent from "./PageContent";
import AppliedFilter from "@/components/ui-search/applied-filter";
import RecommendationCategoryList from "./components/recommendation-list";

SearchDetailPage.propTypes = {
  searchParams: PropTypes.shape({
    title: PropTypes.string,
    categoryId: PropTypes.string,
    createAtFilter: PropTypes.string,
    shiftTiming: PropTypes.string,
    workMode: PropTypes.string,
    yearsOfExperience: PropTypes.string,
  }),
};

function SearchDetailPage(props) {
  const {
    title,
    categoryId,
    createAtFilter,
    shiftTiming,
    workMode,
    yearsOfExperience,
  } = props;
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [recommendation, setRecommendation] = useState([]);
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
          params,
          signal: controller.signal,
        });

        if (isMounted) {
          setJobs(response.data || []);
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
  }, [refreshCount, location.search]); // Add location.search to dependencies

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
    if (!userId) return; // Don't fetch if no userId

    const controller = new AbortController();
    const fetchRecommendation = async () => {
      try {
        const response = await axiosPrivate.get(
          `https://myjobportalflask-b9hzgmg3bhe8hga3.eastus2-01.azurewebsites.net/recommend-categories/${userId}`,
          { signal: controller.signal }
        );
        setRecommendation(response.data);
        console.log(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error("Failed to fetch recommendations:", err);
          setRecommendation([]);
        }
      }
    };

    fetchRecommendation();
    return () => controller.abort();
  }, [userId]); // Only run when userId changes

  return (
    <>
      <div className="px-6 pt-6 block md:hidden md:mb-0">
        <SearchContainer></SearchContainer>
      </div>

      <div className="p-6">
        {/* category */}
        <CategoriesList categories={categories}></CategoriesList>

        {/* recommendation list */}
        {recommendation ? (
          <RecommendationCategoryList
            recommendation={recommendation.slice(0, 5)}
          ></RecommendationCategoryList>
        ) : (
          <></>
        )}

        {/* applied filters */}
        <AppliedFilter categories={categories}></AppliedFilter>

        {/* page content */}
        <PageContent jobs={jobs} userId={userId} onJobSave={handleJobSave}>
          {" "}
        </PageContent>
      </div>
    </>
  );
}

export default SearchDetailPage;
