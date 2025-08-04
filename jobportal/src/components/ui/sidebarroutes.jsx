import React from "react";
import PropTypes from "prop-types";
import { Bookmark, Compass, Home, List, User, UserPen } from "lucide-react";
import SideBarRouteItem from "./sidebarrouteitem";
import { useLocation, useNavigate } from "react-router-dom";
import Box from "../ui-reusable/box";
import { Separator } from "../ui-reusable/separator";
import DateFilter from "../ui-search/dateFilter";
import CheckBoxContainer from "./check-box-container";
import qs from "query-string";
SidebarRoutes.propTypes = {};

const adminRoutes = [
  {
    icon: List,
    label: "Jobs",
    href: "/admin/jobs",
  },
  {
    icon: List,
    label: "Companies",
    href: "/admin/companies",
  },
  {
    icon: Compass,
    label: "Analytics",
    href: "/admin/analytics",
  },
];

const guestRoutes = [
  {
    icon: Home,
    label: "Home",
    href: "/",
  },
  {
    icon: Compass,
    label: "Search",
    href: "/search",
  },
  {
    icon: User,
    label: "Profile",
    href: "/user",
  },
  {
    icon: Bookmark, // Fixed from BookMarked to Bookmark
    label: "Saved Jobs",
    href: "/saved-jobs", // Changed to consistent URL format
  },
];

const shiftTimingsData = [
  {
    value: "full-time",
    label: "Full Time",
  },
  {
    value: "part-time",
    label: "Part Time",
  },
  {
    value: "contract",
    label: "Contract",
  },
];

const workingModesData = [
  {
    value: "remote",
    label: "Remote",
  },
  {
    value: "hybrid",
    label: "Hybrid",
  },
  {
    value: "office",
    label: "Office",
  },
];

const experienceData = [
  {
    value: "0",
    label: "No experience needed",
  },
  {
    value: "1",
    label: "Fresher",
  },
  {
    value: "2",
    label: "0-2 years",
  },
  {
    value: "3",
    label: "2-4 years",
  },
  {
    value: "5",
    label: "5+ years",
  },
];

function SidebarRoutes(props) {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");
  const isSearchPage = location.pathname.startsWith("/search");
  const routes = isAdminPage ? adminRoutes : guestRoutes;
  const navigate = useNavigate();

  const handleShiftTimingChange = (shiftTimings) => {
    const currentQueryParams = qs.parseUrl(window.location.href).query;
    const updatedQueryParams = {
      ...currentQueryParams,
      shiftTiming: shiftTimings,
    };

    const url = qs.stringifyUrl(
      {
        url: location.pathname,
        query: updatedQueryParams,
      },
      {
        skipNull: true,
        skipEmptyString: true,
        arrayFormat: "comma",
      }
    );
    navigate(url);
  };

  const handleWorkingModeChange = (workingModes) => {
    const currentQueryParams = qs.parseUrl(window.location.href).query;
    const updatedQueryParams = {
      ...currentQueryParams,
      workMode: workingModes,
    };

    const url = qs.stringifyUrl(
      {
        url: location.pathname,
        query: updatedQueryParams,
      },
      {
        skipNull: true,
        skipEmptyString: true,
        arrayFormat: "comma",
      }
    );
    navigate(url);
  };

  const handleExperience = (experience) => {
    const currentQueryParams = qs.parseUrl(window.location.href).query;
    const updatedQueryParams = {
      ...currentQueryParams,
      yearsOfExperience: experience,
    };

    const url = qs.stringifyUrl(
      {
        url: location.pathname,
        query: updatedQueryParams,
      },
      {
        skipNull: true,
        skipEmptyString: true,
        arrayFormat: "comma",
      }
    );
    navigate(url);
  };

  return (
    <div className="flex flex-col w-full">
      {routes.map((route) => (
        <SideBarRouteItem
          key={route.href}
          icon={route.icon}
          label={route.label}
          href={route.href}
        />
      ))}

      {isSearchPage && (
        <Box className="px-4 py-4 items-start justify-start space-y-4 flex-col">
          <Separator className="bg-black"></Separator>
          <h2 className="text-lg text-muted-foreground tracking-wide">
            Filters
          </h2>

          {/* filter the data by createAt */}
          <DateFilter></DateFilter>

          <Separator className="bg-black"></Separator>

          <h2 className="text-lg text-muted-foreground tracking-wide">
            Working Schedule
          </h2>
          <CheckBoxContainer
            data={shiftTimingsData}
            onChange={handleShiftTimingChange}
          ></CheckBoxContainer>

          <Separator className="bg-black"></Separator>

          <h2 className="text-lg text-muted-foreground tracking-wide">
            Working Mode
          </h2>
          <CheckBoxContainer
            data={workingModesData}
            onChange={handleWorkingModeChange}
          ></CheckBoxContainer>

          <Separator className="bg-black"></Separator>

          <h2 className="text-lg text-muted-foreground tracking-wide">
            Experience
          </h2>
          <CheckBoxContainer
            data={experienceData}
            onChange={handleExperience}
          ></CheckBoxContainer>
        </Box>
      )}
    </div>
  );
}

export default SidebarRoutes;
