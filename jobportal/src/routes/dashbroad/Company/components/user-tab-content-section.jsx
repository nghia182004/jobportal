import React, { use, useState } from "react";
import PropTypes from "prop-types";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui-reusable/tabs";
import PreviewMode from "@/components/ui-reusable/preview";
import UserJobsTabContent from "./user-jobs-tab-content";

UserTabContentSection.propTypes = {
  userId: PropTypes.string,
  onSuccess: PropTypes.func,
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

  company: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      name: PropTypes.string,
      overview: PropTypes.string,
      description: PropTypes.string,
      logo: PropTypes.string,
      whyJoinUs: PropTypes.string,
      followers: PropTypes.arrayOf({
        userId: PropTypes.number,
        id: PropTypes.number,
        companyId: PropTypes.number,
      }),
    })
  ),
};

function UserTabContentSection(props) {
  const { company, userId, jobs, onSuccess, jobsByCompany } = props;
  const [isLoading, setIsLoading] = useState(false);

  const axiosPrivate = useAxiosPrivate();
  const [localFollowers, setLocalFollowers] = useState([]);

  if (!company || !jobs || !userId || !jobsByCompany)
    return <div>Loading...</div>;
  return (
    <div className="w-full my-4 mt-18">
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-transparent shadow-none">
          <TabsTrigger
            value="overview"
            className="data-[state=active]:border-l-0 data-[state=active]:border-r-0 data-[state=active]:border-t-0 data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none bg-transparent text-base font-sans tracking-wide"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="joinus"
            className="data-[state=active]:border-l-0 data-[state=active]:border-r-0 data-[state=active]:border-t-0 data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none bg-transparent text-base font-sans tracking-wide"
          >
            Why Join Us
          </TabsTrigger>
          <TabsTrigger
            value="jobs"
            className="data-[state=active]:border-l-0 data-[state=active]:border-r-0 data-[state=active]:border-t-0 data-[state=active]:border-b-2 data-[state=active]:border-purple-500 rounded-none bg-transparent text-base font-sans tracking-wide"
          >
            Jobs
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          {company.overview ? (
            <PreviewMode value={company.overview}></PreviewMode>
          ) : (
            ""
          )}
        </TabsContent>
        <TabsContent value="joinus">
          {company.whyJoinUs ? (
            <PreviewMode value={company.whyJoinUs}></PreviewMode>
          ) : (
            ""
          )}
        </TabsContent>
        <TabsContent value="jobs">
          <UserJobsTabContent
            userId={userId}
            jobs={jobs}
            jobsByCompany={jobsByCompany}
            onSuccess={onSuccess}
          ></UserJobsTabContent>
        </TabsContent>
        <TabsContent></TabsContent>
      </Tabs>
    </div>
  );
}

export default UserTabContentSection;
