import React from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import JobCardItem from "@/components/ui-search/job-card-item";

PageContent.propTypes = {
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

function PageContent(props) {
  const { jobs, userId, onJobSave } = props;
  if (jobs.length === 0) {
    return (
      <div className="flex items-center justify-center flex-col">
        <div className="w-full h-[60vh] relative flex items-center justify-center">
          <img
            alt="Not Found"
            src="../../../../../img/10740175.jpg"
            className="w-full h-full object-contain"
          ></img>
        </div>
        <h2 className="text-4xl font-semibold text-muted-foreground">
          No Job Found
        </h2>
      </div>
    );
  }
  return (
    <div className="pt-6">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          layout
          className="grid grid-cols-1 md:grid-cols-3 2xl:grid-cols-5 gap-2"
        >
          {jobs.map((job) => (
            <JobCardItem
              key={job.id}
              job={job}
              userId={userId}
              onJobSave={onJobSave}
            ></JobCardItem>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default PageContent;
