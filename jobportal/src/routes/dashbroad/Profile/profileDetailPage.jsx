import React, { Fragment, useEffect, useState } from "react";
import PropTypes from "prop-types";
import Box from "@/components/ui-reusable/box";
import CustomBreadCrumb from "@/components/ui-reusable/custom-bread-crumb";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { Link, useNavigate } from "react-router-dom";
import { Eye, User } from "lucide-react";
import UserNameForm from "@/components/ui-profile/usernameForm";
import GmailForm from "@/components/ui-profile/gmailForm";
import ContactForm from "@/components/ui-profile/contactForm";
import ResumesForm from "@/components/ui-profile/resumeForm";
import { DataTable } from "@/components/ui-reusable/data-table";
import { columns } from "./components/columns";
import { format } from "date-fns";
import {
  Card,
  CardDescription,
  CardTitle,
} from "@/components/ui-reusable/card";
import { truncate } from "lodash";
import { Button } from "@/components/ui-reusable/button";

ProfileDetailPage.propTypes = {};

function ProfileDetailPage(props) {
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);
  const [userId, setUserId] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companiesfollowed, setCompaniesfollowed] = useState(null);
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  const [filteredAppliedJobs, setFilteredAppliedJobs] = useState([]);

  // Create a combined loading state
  const [apiStates, setApiStates] = useState({
    jobsLoaded: false,
    userInfoLoaded: false,
    userLoaded: false,
  });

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
          navigate("/user", { replace: true });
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
    const controller = new AbortController();
    const fetchCompaniesfollowed = async () => {
      try {
        const response = await axiosPrivate.get(`/users/companiesfollowed`, {
          signal: controller.signal,
        });
        setCompaniesfollowed(response.data);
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

    fetchCompaniesfollowed();
    return () => controller.abort();
  }, [refreshCount]);

  useEffect(() => {
    if (
      apiStates.userInfoLoaded &&
      apiStates.jobsLoaded &&
      userInfo?.appliedJobs.length > 0
    ) {
      const filtered = jobs
        .filter((job) =>
          userInfo.appliedJobs.some(
            (appliedJobs) => Number(appliedJobs.jobId) === Number(job.id)
          )
        )
        .map((job) => ({
          ...job,
          appliedAt: userInfo.appliedJobs.find(
            (appliedJob) => Number(appliedJob.jobId) === Number(job.id)
          )?.appliedAt,
        }));
      setFilteredAppliedJobs(filtered);
    }
  }, [apiStates.userInfoLoaded, apiStates.jobsLoaded, jobs, userInfo]);

  const formattedJobs =
    filteredAppliedJobs.map((job) => ({
      id: job.id,
      title: job.title,
      company: job.company ? job.company.name : "",
      category: job.category ? job.category : "",
      appliedAt: job.appliedAt
        ? format(new Date(job.appliedAt), "MMM do, yyyy") // Fixed date parsing
        : "N/A",
    })) || [];

  if (!companiesfollowed) return <div>Loading...</div>;

  return (
    <div className="flex-col p-4 md:p-8 items-center justify-center flex">
      <Box>
        <CustomBreadCrumb breadCrumbPage="My Profile"></CustomBreadCrumb>
      </Box>

      <Box className="flex-col p-4 rounded-md border mt-8 w-full space-y-6">
        <div className="aspect-square w-24 h-24 rounded-full shadow-md relative">
          {userInfo?.profileImage ? (
            <img
              className="w-full h-full object-cover rounded-full"
              alt="User Profile Img"
              src={userInfo.profileImage}
            />
          ) : (
            <User className="w-full h-full text-gray-400 p-2" />
          )}
        </div>
        {/* username form*/}
        <UserNameForm
          initialData={userInfo}
          userId={userId}
          onSuccess={() => setRefreshCount((prev) => prev + 1)}
        ></UserNameForm>
        {/* gmail form*/}
        <GmailForm
          initialData={userInfo}
          userId={userId}
          onSuccess={() => setRefreshCount((prev) => prev + 1)}
        ></GmailForm>
        {/* contact form*/}
        <ContactForm
          initialData={userInfo}
          userId={userId}
          onSuccess={() => setRefreshCount((prev) => prev + 1)}
        ></ContactForm>
        {/*resume form*/}

        <ResumesForm
          initialData={userInfo || { resumes: [] }}
          userId={userId}
          onSuccess={() => setRefreshCount((prev) => prev + 1)}
        />
      </Box>

      {/* applied jobs list */}

      <Box className="flex-col items-start justify-start mt-12">
        <h2 className="text-2xl text-muted-foreground font-semibold">
          Apllied Jobs
        </h2>

        <div className="w-full mt-6">
          <DataTable
            columns={columns}
            searchKey="company"
            data={formattedJobs}
          />
        </div>
      </Box>

      <Box className="flex-col items-start justify-start mt-12">
        <h2 className="text-2xl text-muted-foreground font-semibold">
          Followed Companies
        </h2>

        <div className="mt-6 w-full grid grid-cols-1 md:grid-cols-3 2xl:grid-cols-6 gap-2">
          {companiesfollowed === 0 ? (
            <p>No companies followed</p>
          ) : (
            <Fragment>
              {companiesfollowed.map((com) => (
                <Card className="p-3 space-y-2 relative" key={com.id}>
                  <div className="w-full flex items-center justify-end">
                    <Link to={`/company/${com.id}`}>
                      <Button
                        type="button"
                        variant={"ghost"}
                        size={"icon"}
                        className="hover:bg-neutral-300"
                      >
                        <Eye className="w-4 h-4"></Eye>{" "}
                      </Button>
                    </Link>
                  </div>
                  {com?.logo && (
                    <div className="w-full h-24 flex items-center justify-center relative overflow-hidden">
                      <img
                        alt="logo"
                        src={com.logo}
                        className="object-contain w-full h-full"
                      ></img>
                    </div>
                  )}
                  <CardTitle className="text-lg">{com?.name}</CardTitle>
                  {com.description && (
                    <CardDescription>
                      {truncate(com?.description, {
                        length: 80,
                        omission: "...",
                      })}
                    </CardDescription>
                  )}
                </Card>
              ))}
            </Fragment>
          )}
        </div>
      </Box>
    </div>
  );
}

export default ProfileDetailPage;
