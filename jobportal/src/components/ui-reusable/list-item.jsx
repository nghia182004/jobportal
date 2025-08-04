import React from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export const ListItem = (props) => {
  const { category, onSelect, isChecked } = props;

  return (
    <div
      className="flex items-center px-2 py-1 cursor-pointer hover:bg-gray-50 text-muted-foreground hover:text-primary"
      onClick={() => onSelect(category)}
    >
      <Check
        className={cn(
          "ml-auto h-4 w-4",
          isChecked ? "opacity-100" : "opacity-0"
        )}
      />
      <p className="w-full truncate text-sm whitespace-nowrap">
        {category.label}
      </p>
    </div>
  );
};

ListItem.propTypes = {
  category: PropTypes.shape({
    label: PropTypes.string.isRequired,
    // Add other category properties if available
  }).isRequired,
  onSelect: PropTypes.func.isRequired,
  isChecked: PropTypes.bool.isRequired,
};
