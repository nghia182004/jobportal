import React, { useState } from "react";
import PropTypes from "prop-types";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useNavigate } from "react-router-dom";
import qs from "query-string";
import Box from "../ui-reusable/box";
import { Input } from "../ui-reusable/input";
import { Button } from "../ui-reusable/button";
import { Search } from "lucide-react";
HomeSearchContainer.propTypes = {};

function HomeSearchContainer(props) {
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);
  const [title, setTitle] = useState("");

  const navigate = useNavigate();

  const handleClick = () => {
    const href = qs.stringifyUrl({
      url: "/search",
      query: {
        title: title || undefined,
      },
    });
    navigate(href);
  };
  return (
    <div className="w-full items-center justify-center hidden md:flex mt-8 px-4">
      <Box className="w-3/4 p-4 rounded-full h-16 shadow-lg px-12 text-muted-foreground gap-3 bg-neutral-50">
        <Input
          placeholder="Search by Job name...."
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 text-lg font-sans bg-transparent outline-none border-none min-w-72 focus:outline-none focus:ring-0 focus:border-none"
        ></Input>

        <Button
          type="button "
          onClick={handleClick}
          disabled={!title}
          className="bg-purple-600 hover:bg-purple-700"
          size={"icon"}
        >
          <Search className="w-5 h-5 min-w-5"></Search>
        </Button>
      </Box>
    </div>
  );
}

export default HomeSearchContainer;
