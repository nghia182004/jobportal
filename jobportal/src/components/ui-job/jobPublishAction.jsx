import React, { useState } from "react";
import PropTypes, { string } from "prop-types";
import { boolean } from "zod";
import { Button } from "../ui-reusable/button";
import { Trash } from "lucide-react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

JobPublishAction.propTypes = {
  disabled: PropTypes.bool,
  jobId: PropTypes.string,
  isPublished: PropTypes.bool,
};

function JobPublishAction(props) {
  const { disabled, jobId, isPublished } = props;
  const [isLoading, setIsLoading] = useState(false);
  const axiosPrivate = useAxiosPrivate();
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;

  const navigate = useNavigate();

  const onClick = async () => {
    try {
      setIsLoading(true);
      if (isPublished) {
        const response = await axiosPrivate.patch(
          UPDATEJOB_URL,
          { isPublished: false },
          {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
          }
        );

        if (response.status === 200) {
          toast.success("Job is unpublished");
          if (props.onSuccess) {
            props.onSuccess();
          }
        }
      } else {
        const response = await axiosPrivate.patch(
          UPDATEJOB_URL,
          { isPublished: true },
          {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
          }
        );

        if (response.status === 200) {
          toast.success("Job is published");
          if (props.onSuccess) {
            props.onSuccess();
          }
        }
      }
    } catch (error) {
      toast.error("something went wrong");
      console.log(error?.message);
    } finally {
      setIsLoading(false);
    }
  };
  const onDelete = async () => {
    const controller = new AbortController();
    try {
      setIsLoading(true);

      const deleteResponse = await axiosPrivate.delete(UPDATEJOB_URL, {
        signal: controller.signal,
      });

      if (deleteResponse.status === 200) {
        toast.success("Job and all associated files deleted successfully");
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to delete job and associated files";
      toast.error(errorMessage);
      console.error("Delete error:", error?.message);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex items-center gap-x-3">
      <Button
        type={"button"}
        variant={"outline"}
        onClick={onClick}
        disabled={disabled || isLoading}
        size={"sm"}
      >
        {isPublished ? "Unpublish" : "Publish"}
      </Button>
      <Button
        type={"button"}
        variant={"destructive"}
        size={"icon"}
        disabled={isLoading}
        onClick={onDelete}
        className="bg-red-600 hover:bg-red-800"
      >
        {" "}
        <Trash className="w-4 h-4"></Trash>
      </Button>
    </div>
  );
}

export default JobPublishAction;
