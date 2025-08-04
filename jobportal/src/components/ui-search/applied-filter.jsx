import React from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../ui-reusable/button";

AppliedFilter.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.string,
    })
  ),
};

function AppliedFilter(props) {
  const { categories } = props;
  const location = useLocation();
  const navigate = useNavigate();

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category?.name || categoryId; // Fallback to ID if not found
  };

  const searchParams = new URLSearchParams(location.search);

  // Get all current parameters as an object
  const currentParams = Object.fromEntries(searchParams.entries());

  // Return null if no filters are applied
  if (searchParams.size === 0) return null;
  return (
    <>
      <div className="mt-4 flex items-center gap-4">
        {/* Shift Timing Filters */}
        {currentParams.categoryId?.split(",").map((item, index) => (
          <Button
            variant="outline"
            type="button"
            key={`shift-${item}-${index}`}
            className="flex items-center gap-x-2 text-neutral-500 px-2 py-1 rounded-md bg-purple-50/80 border-purple-200 capitalize cursor-pointer hover:bg-purple-50"
          >
            {getCategoryName(item)}
          </Button>
        ))}
        {/* Shift Timing Filters */}
        {currentParams.shiftTiming?.split(",").map((item, index) => (
          <Button
            variant="outline"
            type="button"
            key={`shift-${item}-${index}`}
            className="flex items-center gap-x-2 text-neutral-500 px-2 py-1 rounded-md bg-purple-50/80 border-purple-200 capitalize cursor-pointer hover:bg-purple-50"
          >
            {item}
          </Button>
        ))}

        {/* Work Mode Filters */}
        {currentParams.workMode?.split(",").map((item, index) => (
          <Button
            variant="outline"
            type="button"
            key={`workmode-${item}-${index}`}
            className="flex items-center gap-x-2 text-neutral-500 px-2 py-1 rounded-md bg-purple-50/80 border-purple-200 capitalize cursor-pointer hover:bg-purple-50"
          >
            {item}
          </Button>
        ))}
      </div>
    </>
  );
}

export default AppliedFilter;
