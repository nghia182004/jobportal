import React from "react";
import PropTypes from "prop-types";
import { Icon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

SideBarRouteItem.propTypes = {
  icon: Icon,
  label: PropTypes.string,
  href: PropTypes.string,
};
function SideBarRouteItem(props) {
  const { icon: Icon, label, href } = props;

  const location = useLocation();
  const navigate = useNavigate();
  const isActive =
    (location.pathname === "/" && href === "/") ||
    (href !== "/" &&
      (location.pathname === href || location.pathname.startsWith(`${href}/`)));

  const onClick = () => {
    navigate(href);
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-x-2 text-neutral-500 text-sm front-[500] pl-6 transition-all hover:text-neutral-600 hover:bg-neutral-300/20",
        isActive &&
          "text-purple-700 bg-purple-700/20 hover:bg-purple-200/20 hover:text-purple-700"
      )}
    >
      <div className="flex items-center gap-x-2 py-4">
        <Icon
          className={cn("text-neutral-500", isActive && "text-purple-700")}
          size={22}
        ></Icon>
        {label}
      </div>
      {/* highlight the border */}
      <div
        className={cn(
          "ml-auto opacity-0 border-2 border-purple-700 h-full trasition-all",
          isActive && "opacity-100"
        )}
      ></div>
    </button>
  );
}

export default SideBarRouteItem;
