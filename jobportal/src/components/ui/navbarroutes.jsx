import React from "react";
import PropTypes from "prop-types";

import { Link, useLocation, useNavigate } from "react-router-dom"; // Changed import
import { Button } from "../ui-reusable/button";
import { LogOut } from "lucide-react";
import useLogout from "@/hooks/useLogout";
import { cn } from "@/lib/utils";
import SearchContainer from "../ui-search/searchContainer";
NavbarRoutes.propTypes = {};

function NavbarRoutes(props) {
  const location = useLocation(); // Replaced usePathname()
  const pathname = location.pathname; // Get current path
  const navigate = useNavigate();
  const logout = useLogout();

  const isAdminPage = pathname?.startsWith("/admin");
  const isPlayerPage = pathname?.startsWith("/jobs");

  const isSearchPage = pathname?.startsWith("/search");

  const signOut = async () => {
    await logout();
    navigate("/linkpage");
  };

  return (
    <>
      {isSearchPage && (
        <div className=" pl-56 hidden md:flex w-full px-2 pr-8 items-center gap-x-6">
          <SearchContainer></SearchContainer>
        </div>
      )}
      <div className="flex gap-x-2 ml-auto">
        {isAdminPage || isPlayerPage ? (
          <Link to="/">
            {" "}
            {/* Changed href to to */}
            <Button
              variant={"outline"}
              size={"sm"}
              className="border-purple-700/20"
            >
              Go to Applicant site
            </Button>
          </Link>
        ) : (
          <Link to="/admin/jobs">
            {" "}
            {/* Changed href to to */}
            <Button
              variant={"outline"}
              size={"sm"}
              className="border-purple-700/20"
            >
              Go to Recuiter site
            </Button>
          </Link>
        )}
        <div>
          <Button
            variant={"outline"}
            size={"sm"}
            className={
              "flex items-center gap-x-2 text-sm front-[500] pl-6 transition-all hover:text-white hover:bg-black"
            }
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
          </Button>
        </div>
      </div>
    </>
  );
}

export default NavbarRoutes;
