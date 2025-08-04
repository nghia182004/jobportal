import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui-reusable/button";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/ui-reusable/data-table";

import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { format } from "date-fns";
import { columns } from "./components/columns";

const CompanyPage = () => {
  const [refreshCount, setRefreshCount] = useState(0);
  const axiosPrivate = useAxiosPrivate();
  const [companies, setCompanies] = useState([]); // Initialize as empty array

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
          navigate("/admin/companies", { replace: true });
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

  const formattedCompanies =
    companies?.map((company) => ({
      id: company.id,
      name: company.name,
      logo: company.logo,
      createAt: company.createAt
        ? format(new Date(company.createAt), "MMM do, yyyy") // Fixed date parsing
        : "N/A",
    })) || [];

  return (
    <div className="p-6">
      <div className="flex items-end justify-end">
        <Link to={"/admin/companies/create"}>
          <Button className="bg-black text-white">
            <Plus className="w-5 h-5 mr-2" /> New Company
          </Button>
        </Link>
      </div>

      {/* Show loading state */}
      {loading ? (
        <div className="mt-6 text-center">Loading companies...</div>
      ) : (
        /* DataTable */
        <div className="mt-6">
          <DataTable
            columns={columns}
            data={formattedCompanies}
            searchKey="name" // Remove array wrapper
          />
        </div>
      )}
    </div>
  );
};
export default CompanyPage;
