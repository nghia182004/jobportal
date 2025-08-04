// src/routes/home.jsx (Dashboard)
import Navbar from "@/components/ui/navbar";
import Sidebar from "@/components/ui/sidebar";
import SearchJobDetail from "./searchJobDetail";

export default function SearchJobDetailPage() {
  return (
    <div className="h-full">
      <header className="h-20 ml:pl-56 fixed inset-y-0 w-full z-50">
        <Navbar />
      </header>
      <div className="hidden md:flex h-full w-56 flex-col fixed inset-y-0 z-50">
        <Sidebar />
      </div>
      <main className="md:pl-56 pt-20 h-full">
        <SearchJobDetail></SearchJobDetail>
      </main>
    </div>
  );
}
