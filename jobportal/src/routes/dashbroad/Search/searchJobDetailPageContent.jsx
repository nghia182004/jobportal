import React, { useState } from "react";
import PropTypes from "prop-types";
import Box from "@/components/ui-reusable/box";
import CustomBreadCrumb from "@/components/ui-reusable/custom-bread-crumb";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui-reusable/button";
import PreviewMode from "@/components/ui-reusable/preview";
import { FileIcon } from "lucide-react";
import ApplyModal from "@/components/ui-reusable/apply-modal";
import toast from "react-hot-toast";

import Banner from "@/components/ui-reusable/banner";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";

SearchJobDetailPageContent.propTypes = {
  jobId: PropTypes.string,
  job: PropTypes.shape({
    description: PropTypes.string,
    short_description: PropTypes.string,
    title: PropTypes.string,
    imageUrl: PropTypes.string,
    companyId: PropTypes.string,

    company: PropTypes.arrayOf(
      PropTypes.shape({
        logo: PropTypes.string,
        name: PropTypes.string,
      })
    ),

    attachments: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string,
        name: PropTypes.string,
        id: PropTypes.string,
      })
    ),
  }),

  userInfo: PropTypes.shape({
    username: PropTypes.string,
    gmail: PropTypes.string,
    resumes: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string,
        name: PropTypes.string,
      })
    ),
    appliedJobs: PropTypes.arrayOf(
      PropTypes.shape({
        userId: PropTypes.string,
        jobId: PropTypes.string,
      })
    ),
    activeResumeId: PropTypes.string,
  }),
};

function SearchJobDetailPageContent(props) {
  const { jobId, job, userInfo } = props;

  const axiosPrivate = useAxiosPrivate();

  if (!job) return <div>Loading job details...</div>;
  if (!userInfo) return <div>Loading user details...</div>;
  if (!jobId) return <div>Loading jobId details...</div>;

  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const onApplied = async () => {
    try {
      setIsLoading(true);

      const response = await axiosPrivate.post(`users/jobs/${job.id}/applyjob`);

      await axiosPrivate.post(
        `email/sendmail`,
        { username: userInfo?.username, gmail: userInfo?.gmail },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 201) {
        toast.success("Apply successfully");
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (error) {
      console.log(`${error}`);
      toast.error("Apply failed");
    } finally {
      setOpen(false);
      setIsLoading(false);
    }
  };

  return (
    <>
      <ApplyModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onApplied}
        loading={isLoading}
        userInfo={userInfo}
      ></ApplyModal>

      {userInfo &&
        userInfo?.appliedJobs?.some(
          (appliedJob) => appliedJob.jobId === jobId
        ) && (
          <Banner variant={"success"} label="Thank you for applying!"></Banner>
        )}
      <Box className="mt-4">
        <CustomBreadCrumb
          breadCrumbItem={[{ label: "Search", link: "/search" }]}
          breadCrumbPage={job?.title !== undefined ? job.title : ""}
        ></CustomBreadCrumb>
      </Box>

      {/* job cover img */}

      <Box className="mt-4">
        <div className="w-full flex items-center h-72 relative rounded-md overflow-hidden">
          {job?.imageUrl ? (
            <img
              alt={job.title}
              src={job?.imageUrl}
              className="object-cover w-full h-full"
            ></img>
          ) : (
            <div className="w-full h-full bg-purple-100 flex items-center justify-center">
              <h2 className="text-3xl font-semibold tracking-wider">
                {job?.title}
              </h2>
            </div>
          )}
        </div>
      </Box>

      {/* title and action button */}

      <Box className="mt-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-neutral-600">
            {job?.title}
          </h2>

          <Link to={`/company/${job?.companyId}`}>
            <div className="flex items-center gap-2 mt-1">
              {job.company?.logo && (
                <img
                  alt={job?.company?.name}
                  src={job?.company?.logo}
                  width={25}
                  height={25}
                ></img>
              )}
              <p className="text-muted-foreground text-sm font-semibold">
                {job?.company?.name}
              </p>
            </div>
          </Link>
        </div>

        {/* action button */}

        <div>
          {" "}
          {userInfo ? (
            <>
              {!userInfo?.appliedJobs?.some(
                (appliedJob) => appliedJob.jobId === jobId
              ) ? (
                <Button
                  type="button"
                  className="text-sm bg-purple-700 text-white
                hover:bg-purple-900 hover:shadow-sm"
                  onClick={() => setOpen(true)}
                >
                  {" "}
                  Apply
                </Button>
              ) : (
                <Button
                  type="button"
                  className="text-sm text-purple-700 
                hover:bg-purple-900 hover:shadow-sm border-purple-500 hover:text-white"
                  variant={"outline"}
                >
                  Already Applied
                </Button>
              )}
            </>
          ) : (
            <Link href={"/user"}>
              <Button
                type="button"
                className="text-sm px-8 bg-purple-700 hover:bg-purple-900 hover:shadow-sm text-white"
              >
                Update Profile
              </Button>
            </Link>
          )}
        </div>
      </Box>

      {/* description */}
      <Box className="flex-col my-4 items-start justify-start px-4 gap-2">
        <h2 className="text-lg font-semibold ">Description: </h2>
        <p className="font-sans"> {job?.short_description}</p>
      </Box>

      {job?.description && (
        <Box>
          <PreviewMode value={job?.description}></PreviewMode>
        </Box>
      )}

      {job?.attachments && job?.attachments.length > 0 && (
        <Box className="flex-col my-4 items-start justify-start px-4 font-sans">
          <h2 className="text-lg font-semibold">Attachments: </h2>
          <p>Download the attachments about the job</p>
          {job?.attachments.map((item) => (
            <div key={item.id} className="space-y-3">
              <Link
                to={item.url}
                target="_blank"
                download
                className="flex items-center gap-1 text-purple-500"
              >
                {" "}
                <FileIcon className="w-4 h-4 mr-2"></FileIcon>
                <p>{item.name}</p>
              </Link>
            </div>
          ))}
        </Box>
      )}
    </>
  );
}

export default SearchJobDetailPageContent;
