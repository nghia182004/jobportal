import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Checkbox } from "../ui-reusable/checkbox";
import { cn } from "@/lib/utils";

CheckBoxContainer.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string,
      label: PropTypes.string,
      checked: PropTypes.bool,
    })
  ),
  onChange: PropTypes.func,
};

function CheckBoxContainer(props) {
  const { data, onChange } = props;
  const [filters, setFilters] = useState(data);

  const handleCheckedChange = (applied) => {
    const updatedFilters = filters.map((item) => {
      if (item.value === applied.value) {
        return {
          ...item,
          checked: !item.checked,
        };
      }
      return item;
    });

    setFilters(updatedFilters);

    onChange(
      updatedFilters.filter((item) => item.checked).map((item) => item.value)
    );
  };

  useEffect(() => {
    setFilters(data);
  }, [data]);
  return (
    <div className="flex w-full flex-col items-start justify-start gap-2">
      {filters.map((item) => (
        <div
          key={item.value}
          className={cn(
            "flex items-center gap-2",
            item.checked ? "text-purple-500" : "text-muted-foreground"
          )}
        >
          <Checkbox
            checked={item.checked || false}
            onCheckedChange={() => handleCheckedChange(item)}
          ></Checkbox>
          {item.label}
        </div>
      ))}
    </div>
  );
}

export default CheckBoxContainer;
