import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button } from "@/components/ui-reusable/button";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import qs from "query-string";

RecommendationItem.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
};

function RecommendationItem(props) {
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
        "whitespace-nowrap text-sm tracking-wider text-muted-foreground bg-neutral-300 px-2 py-[2px] hover:bg-neutral-500 hover:text-white transition cursor-pointer hover:shadow-md border-none"
      )}
    >
      {label}
    </Button>
  );
}

export default RecommendationItem;
