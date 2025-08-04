import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button } from "@/components/ui-reusable/button";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import qs from "query-string";

CategoriesItem.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
};

function CategoriesItem(props) {
  const { label, value } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const currentCategoryId = searchParams.get("categoryId");
  const currentTitle = searchParams.get("title");

  const isSelected = currentCategoryId === value;

  const onClick = () => {
    const url = qs.stringifyUrl(
      {
        url: location.pathname,
        query: {
          title: currentTitle,
          categoryId: isSelected ? null : value,
        },
      },
      { skipNull: true, skipEmptyString: true }
    );
    navigate(url);
  };

  return (
    <Button
      type="button"
      onClick={onClick}
      variant={"outline"}
      className={cn(
        "whitespace-nowrap text-sm tracking-wider text-muted-foreground border px-2 py-[2px] rounded-md hover:bg-purple-700 hover:text-white transition cursor-pointer hover:shadow-md",
        isSelected && "bg-purple-700 text-white shadox-md"
      )}
    >
      {label}
    </Button>
  );
}

export default CategoriesItem;
