import React from "react";
import PropTypes from "prop-types";
import PageContent from "../../Search/PageContent";

UserJobsTabContent.propTypes = {
  userId: PropTypes.string,
  onSuccess: PropTypes.func,
  jobsByCompany: PropTypes.arrayOf(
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
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),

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
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),
};

function UserJobsTabContent(props) {
  const { jobs, userId, onSuccess, jobsByCompany } = props;
  if (!jobs || !userId) return <div>Loading...</div>;
  return (
    <PageContent
      jobs={jobsByCompany}
      userId={userId}
      onJobSave={onSuccess}
    ></PageContent>
  );
}

export default UserJobsTabContent;
