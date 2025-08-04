import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Search, X } from "lucide-react";
import { Input } from "../ui-reusable/input";
import { Button } from "../ui-reusable/button";
import { useLocation, useNavigate } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";
import qs from "query-string";
SearchContainer.propTypes = {};

function SearchContainer(props) {
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);

  const currentCategoryId = searchParams.get("categoryId");
  const currentTitle = searchParams.get("title");
  const createAtFilter = searchParams.get("createAtFilter");
  const currentShiftTiming = searchParams.get("shiftTiming");
  const currentWorkMode = searchParams.get("workMode");
  const currentyearsOfExperience = searchParams.get("yearsOfExperience");

  const [value, setValue] = useState(currentTitle || "");

  const debounceValue = useDebounce(value);

  useEffect(() => {
    const url = qs.stringifyUrl(
      {
        url: location.pathname,
        query: {
          title: debounceValue,
          categoryId: currentCategoryId,
          createAtFilter: createAtFilter,
          shiftTiming: currentShiftTiming,
          workMode: currentWorkMode,
          yearsOfExperience: currentyearsOfExperience,
        },
      },
      { skipNull: true, skipEmptyString: true }
    );
    navigate(url);
  }, [
    debounceValue,
    currentCategoryId,
    location.pathname,
    navigate,
    createAtFilter,
    currentShiftTiming,
    currentWorkMode,
    currentyearsOfExperience,
  ]);

  return (
    <>
      <div className="flex items-center gap-x-2 relative flex-1">
        <Search className="h-4 w-4 text-neutral-600 absolute left-3"></Search>
        <Input
          placeholder="Search for a job using title"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full pl-9 rounded-lg bg-purple-50/80 focus-visible:ring-purple-200 text-sm"
        ></Input>

        {value && (
          <Button
            className="hover:scale-125 hover:bg-transparent cursor-pointer absolute right-3"
            variant={"ghost"}
            type="button"
            size={"icon"}
            onClick={() => setValue("")}
          >
            <X className="w-4 h-4"></X>
          </Button>
        )}
      </div>
    </>
  );
}

export default SearchContainer;
