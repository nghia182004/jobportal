import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Box from "@/components/ui-reusable/box";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui-reusable/separator";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui-reusable/card";
import { BriefcaseBusiness } from "lucide-react";
import { OverviewPieChart } from "@/components/ui-reusable/overview-pie-chart";

AnalyticsDetailPage.propTypes = {};

function AnalyticsDetailPage(props) {
  const [refreshCount, setRefreshCount] = useState(0);
  const axiosPrivate = useAxiosPrivate();
  const [companies, setCompanies] = useState([]);
  const [totalCompanies, setTotalCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [graphJob, setGraphJob] = useState(null);
  const [graphCompany, setGraphCompany] = useState(null);
  const [totalJobs, setTotalJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchCompanies = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/companies`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setCompanies(response.data || []); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/analytics", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCompanies();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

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
          navigate("/admin/analytics", { replace: true });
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

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchTotalJobs = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/totaljobs`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setTotalJobs(response.data || []); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/analytics", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTotalJobs();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchTotalCompanies = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/totalcompanies`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setTotalCompanies(response.data || []); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/analytics", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTotalCompanies();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchPieJobs = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/piejob`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setGraphJob(response.data); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/analytics", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPieJobs();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchPieCompanies = async () => {
      try {
        const response = await axiosPrivate.get(`/admin/piecompany`, {
          signal: controller.signal,
        });
        if (isMounted) {
          setGraphCompany(response.data); // Ensure array even if null
        }
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error(err);
          navigate("/admin/analytics", { replace: true });
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPieCompanies();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [refreshCount]);

  if (
    !jobs ||
    !totalCompanies ||
    !totalJobs ||
    !companies ||
    !graphJob ||
    !graphCompany
  )
    return <div>Loading...</div>;

  return (
    <Box className="flex-col items-start p-4">
      <div className="flex flex-col items-start">
        <h2 className="font-sans tracking-wider font-bold text-2xl">
          Dashboard
        </h2>
        <p className="text-sm text-muted-foreground">
          Overview of your account
        </p>
      </div>

      <Separator className="bg-black my-4"></Separator>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-4 w-full">
        {/* total job on the portal */}
        <Card>
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Total Jobs
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {totalJobs.length}
          </CardContent>
        </Card>

        {/* total job on the portal by user */}

        <Card>
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Total Jobs by user
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {jobs.length}
          </CardContent>
        </Card>
        {/* total company on the portal  */}

        <Card>
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Total Companies
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {totalCompanies.length}
          </CardContent>
        </Card>
        {/* total company on the portal by user */}
        <Card>
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Total Jobs by user
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {companies.length}
          </CardContent>
        </Card>

        {/* month wise jobs count */}
        <Card className="col-span-1 md:col-span-2">
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Month Wise Jobs Count
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            <OverviewPieChart data={graphJob}></OverviewPieChart>
          </CardContent>
        </Card>
        {/* month wise companies count */}

        <Card className="col-span-1 md:col-span-2">
          <CardHeader className="w-full flex items-center justify-between flex-row">
            <CardTitle className="text-sm font-medium flex-1">
              Month Wise Companies Count
            </CardTitle>
            <BriefcaseBusiness className="w-4 h-4 " />
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            <OverviewPieChart data={graphCompany}></OverviewPieChart>
          </CardContent>
        </Card>
      </div>
    </Box>
  );
}

export default AnalyticsDetailPage;
