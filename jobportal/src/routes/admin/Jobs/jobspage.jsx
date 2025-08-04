import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui-reusable/button";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/ui-reusable/data-table";
import { columns } from "./components/columns";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { format } from "date-fns";

const Jobspage = () => {
  const [refreshCount, setRefreshCount] = useState(0);
  const axiosPrivate = useAxiosPrivate();
  const [jobs, setJobs] = useState([]); // Initialize as empty array
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/jobs`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setJobs(response.data || []); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/jobs", { replace: true });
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

  const formattedJobs =
    jobs?.map((job) => ({
      id: job.id,
      title: job.title,
      company: job.company || "N/A",
      category: job.category || "N/A",
      isPublished: job.isPublished,
      createAt: job.createAt
        ? format(new Date(job.createAt), "MMM do, yyyy") // Fixed date parsing
        : "N/A",
    })) || [];

  return (
    <div className="p-6">
      <div className="flex items-end justify-end">
        <Link to={"/admin/create"}>
          <Button className="bg-black text-white">
            <Plus className="w-5 h-5 mr-2" /> New Job
          </Button>
        </Link>
      </div>

      {/* Show loading state */}
      {loading ? (
        <div className="mt-6 text-center">Loading jobs...</div>
      ) : (
        /* DataTable */
        <div className="mt-6">
          <DataTable
            columns={columns}
            data={formattedJobs}
            searchKey="title" // Remove array wrapper
          />
        </div>
      )}
    </div>
  );
};
export default Jobspage;
