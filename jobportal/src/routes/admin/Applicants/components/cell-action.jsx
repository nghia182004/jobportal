import React, { useState } from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui-reusable/dropdown-menu";

import { Button } from "@/components/ui-reusable/button";
import {
  ArrowUpDown,
  BadgeCheck,
  Ban,
  Eye,
  File,
  Loader2,
  MoreHorizontal,
  Pencil,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";

CellAction.propTypes = {
  id: PropTypes.string,
  username: PropTypes.string,
  gmail: PropTypes.string,
};

function CellAction(props) {
  const { id, username, gmail } = props;
  const axiosPrivate = useAxiosPrivate();

  const [isLoading, setIsLoading] = useState(false);
  const [isRejection, setIsRejection] = useState(false);

  const sendSelected = async () => {
    setIsLoading(true);
    try {
      await axiosPrivate.post(
        `email/select`,
        { username: username, gmail: gmail },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      toast.success("Mail sent!");
    } catch (error) {
      console.log(error);
      toast.error("something went wrong");
    } finally {
      setIsLoading(false);
    }
  };
  const sendRejected = async () => {
    setIsRejection(true);
    try {
      console.log(username, gmail);
      await axiosPrivate.post(
        `email/reject`,
        { username: username, gmail: gmail },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      toast.success("Mail sent!");
    } catch (error) {
      console.log(error);
      toast.error("something went wrong");
    } finally {
      setIsRejection(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          className="bg-black text-white"
          variant={"ghost"}
          size={"icon"}
        >
          <MoreHorizontal className="h-4 w-4 "></MoreHorizontal>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-white">
        {isLoading ? (
          <DropdownMenuItem className="flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin"></Loader2>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={sendSelected}
            className="flex items-center justify-center"
          >
            <BadgeCheck className="w-4 h-4 mr-2"></BadgeCheck>
            Selected
          </DropdownMenuItem>
        )}
        {isRejection ? (
          <DropdownMenuItem className="flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin"></Loader2>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={sendRejected}
            className="flex items-center justify-center"
          >
            <Ban className="w-4 h-4 mr-2"></Ban>
            Rejected
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CellAction;
