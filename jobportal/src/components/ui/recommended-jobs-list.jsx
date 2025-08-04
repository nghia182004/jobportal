import React from "react";
import PropTypes from "prop-types";
import Box from "../ui-reusable/box";
import PageContent from "@/routes/dashbroad/Search/PageContent";
import { Link } from "react-router-dom";
import { Button } from "../ui-reusable/button";

RecommendedJobsList.propTypes = {
  jobs: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      id: PropTypes.number,
      shiftTiming: PropTypes.string,
      hourlyRate: PropTypes.string,

      workMode: PropTypes.string,
      yearsOfExperience: PropTypes.string,
      short_description: PropTypes.string,
      tags: PropTypes.arrayOf(PropTypes.string),
      createAt: PropTypes.string,
      company: PropTypes.shape({
        logo: PropTypes.string,
        name: PropTypes.string,
        id: PropTypes.number,
      }),
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),
  userId: PropTypes.string,
  onJobSave: PropTypes.func,
};

function RecommendedJobsList(props) {
  const { jobs, userId, onJobSave } = props;

  return (
    <Box className="flex-col justify-center gap-y-4 my-6 mt-12">
      <h2 className="text-2xl tracking-wider font-bold font-sans">
        Recommended Jobs
      </h2>

      <div className="mt-4">
        <PageContent
          jobs={jobs}
          userId={userId}
          onJobSave={onJobSave}
        ></PageContent>
      </div>

      <Link to="/search" className="my-8">
        <Button
          type="button"
          className="w-44 h-12 rounded-xl border border-purple-500 hover:bg-transparent hover:shadow-md text-purple-500 hover:text-purple-600 bg-transparent"
        >
          View All Jobs
        </Button>
      </Link>
    </Box>
  );
}

export default RecommendedJobsList;
