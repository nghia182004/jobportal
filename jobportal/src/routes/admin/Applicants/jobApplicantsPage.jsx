import React from "react";
import PropTypes from "prop-types";
import Navbar from "@/components/ui/navbar";
import Sidebar from "@/components/ui/sidebar";
import JobApplicantsDetailPage from "./jobApplicantsDetailPage";

export default function JobApplicantsPage() {
  return (
    <div className="h-full">
      <header className="h-20 ml:pl-56 fixed inset-y-0 w-full z-50">
        <Navbar />
      </header>
      <div className="hidden md:flex h-full w-56 flex-col fixed inset-y-0 z-50">
        <Sidebar />
      </div>
      <main className="md:pl-56 pt-20 h-full">
        <JobApplicantsDetailPage></JobApplicantsDetailPage>
      </main>
    </div>
  );
}
