// JobDetailPage.jsx
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import {
  ArrowLeft,
  Building,
  Files,
  LayoutDashboard,
  ListCheck,
} from "lucide-react";

import JobPublishAction from "@/components/ui-job/jobPublishAction";
import Banner from "@/components/ui-reusable/banner";
import IconBadge from "@/components/ui-reusable/icon-badge";
import TitleForm from "@/components/ui-job/titleForm";
import CategoryForm from "@/components/ui-job/categoryForm";
import ImageForm from "@/components/ui-job/imageForm";
import ShortDescription from "@/components/ui-job/shortDescription";
import ShiftTimingForm from "@/components/ui-job/shiftTiming";
import HourlyRateForm from "@/components/ui-job/hourlyRate";
import JobModeForm from "@/components/ui-job/jobMode";
import WorkExperienceForm from "@/components/ui-job/experienceForm";
import JobDescription from "@/components/ui-job/jobDescription";
import TagForm from "@/components/ui-job/tagForm";
import CompanyForm from "@/components/ui-job/companyForm";
import AttachmentsForm from "@/components/ui-job/atachmentsForm";

const JobDetailPage = () => {
  const { jobId } = useParams();
  const axiosPrivate = useAxiosPrivate();
  const [job, setJob] = useState(null);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    const fetchJob = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/jobs/${jobId}`, {
          signal: controller.signal,
        });
        setJob(response.data);
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/jobs", { replace: true });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJob();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [jobId, refreshCount]); // Add refreshCount to dependencies

  useEffect(() => {
    const controller = new AbortController();
    const fetchCategory = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/category`, {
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
    const fetchCompany = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/companies`, {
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

    fetchCompany();
    return () => controller.abort();
  }, [refreshCount]);

  if (loading || !job) return <div>Loading...</div>;

  const requiredFields = [
    job.title,
    job.description,
    job.imageUrl,
    job.categoryId,
  ];

  const totalFields = requiredFields.length;
  const completedFields = requiredFields.filter(Boolean).length;
  const completionText = `(${completedFields}/${totalFields})`;

  const isComplete = requiredFields.every(Boolean);

  return (
    <>
      {job ? (
        <div className="p-6">
          <Link to={"/admin/jobs"}>
            <div className="flex items-center gap-3 text-sm text-neutral-500 hover:text-black">
              <ArrowLeft className="w-4 h-4"> </ArrowLeft>
              Back
            </div>
          </Link>
          {/* Title */}
          <div className="flex items-center justify-between my-4">
            <div className="flex flex-col gap-y-2">
              <h1 className="text-2xl font-medium"> Job Setup</h1>
              <span className="text-sm text-neutral-500">
                Complete All Fields {completionText}
              </span>
            </div>

            {/* action button */}
            <JobPublishAction
              jobId={job.id}
              isPublished={job.isPublished}
              disabled={!isComplete}
              onSuccess={() => setRefreshCount((prev) => prev + 1)}
            />
          </div>
          {/* warning */}
          {!job.isPublished && (
            <Banner
              variant={"warning"}
              label="This job is unpublished. It will not be visible in the jobs list"
            />
          )}

          {/* container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16">
            {/* left container */}
            <div>
              {/* title */}
              <div className="flex items-center gap-x-2">
                <IconBadge icon={LayoutDashboard} />
                <h2 className="text-xl text-neutral-700">Customize your job</h2>
              </div>
              {/* title form */}
              <TitleForm
                initialData={job}
                jobId={job.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></TitleForm>
              {/* category form */}
              <CategoryForm
                initialData={job}
                jobId={job.id}
                options={categories.map((category) => ({
                  label: category.name,
                  value: category.id.toString(), // Ensure string conversion
                }))}
                onSuccess={(updatedJob) => {
                  setJob((prev) => ({
                    ...prev,
                    ...updatedJob,
                    categoryId: updatedJob.categoryId,
                  }));
                  setRefreshCount((prev) => prev + 1);
                }}
              ></CategoryForm>
              {/* coverimage form */}
              <ImageForm
                initialData={job}
                jobId={job.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></ImageForm>
              {/* short description */}
              <ShortDescription
                initialData={job}
                jobId={job.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></ShortDescription>
              {/* shift timing */}
              <ShiftTimingForm
                initialData={job}
                jobId={job.id}
                onSuccess={(updatedJob) => {
                  setJob((prev) => ({
                    ...prev,
                    ...updatedJob,
                    shiftTiming: updatedJob.shiftTiming,
                  }));
                  setRefreshCount((prev) => prev + 1);
                }}
              ></ShiftTimingForm>
              {/* hourly rating */}
              <HourlyRateForm
                initialData={job}
                jobId={job.id}
                onSuccess={(updatedJob) => {
                  setJob((prev) => ({
                    ...prev,
                    ...updatedJob,
                    hourlyRate: updatedJob.hourlyRate,
                  }));
                  setRefreshCount((prev) => prev + 1);
                }}
              ></HourlyRateForm>
              {/* Work mode */}
              <JobModeForm
                initialData={job}
                jobId={job.id}
                onSuccess={(updatedJob) => {
                  setJob((prev) => ({
                    ...prev,
                    ...updatedJob,
                    workMode: updatedJob.workMode,
                  }));
                  setRefreshCount((prev) => prev + 1);
                }}
              ></JobModeForm>
              {/* work experience */}
              <WorkExperienceForm
                initialData={job}
                jobId={job.id}
                onSuccess={(updatedJob) => {
                  setJob((prev) => ({
                    ...prev,
                    ...updatedJob,
                    yearsOfExperience: updatedJob.yearsOfExperience,
                  }));
                  setRefreshCount((prev) => prev + 1);
                }}
              ></WorkExperienceForm>
            </div>

            {/* right container */}

            <div className="space-y-6 ">
              <div>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={ListCheck} />
                  <h2 className="text-xl text-neutral-700">Job Requirement</h2>
                </div>

                {/* tag form */}
                <TagForm
                  initialData={job}
                  jobId={job.id}
                  onSuccess={(updatedJob) => {
                    setRefreshCount((prev) => prev + 1);
                  }}
                />
              </div>

              <div>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={Building} />
                  <h2 className="text-xl text-neutral-700">Company details</h2>
                </div>

                {/* company form */}
                <CompanyForm
                  initialData={job}
                  jobId={job.id}
                  options={companies.map((company) => ({
                    label: company.name,
                    value: company.id.toString(), // Ensure string conversion
                  }))}
                  onSuccess={(updatedJob) => {
                    setJob((prev) => ({
                      ...prev,
                      ...updatedJob,
                      companyId: updatedJob.companyId,
                    }));
                    setRefreshCount((prev) => prev + 1);
                  }}
                ></CompanyForm>
              </div>

              <div>
                <div className="flex items-center gap-x-2">
                  <IconBadge icon={Files} />
                  <h2 className="text-xl text-neutral-700">Job Attachments</h2>
                </div>

                {/* Job attachment */}
                <AttachmentsForm
                  initialData={job}
                  jobId={job.id}
                  onSuccess={() => setRefreshCount((prev) => prev + 1)}
                ></AttachmentsForm>
              </div>
            </div>

            {/* description */}

            <div className="col-span-2">
              <JobDescription
                initialData={job}
                jobId={job.id}
                onSuccess={() => setRefreshCount((prev) => prev + 1)}
              ></JobDescription>
            </div>
          </div>
        </div>
      ) : (
        navigate("/admin/jobs", { replace: true })
      )}
    </>
  );
};

export default JobDetailPage;
