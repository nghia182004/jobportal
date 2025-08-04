import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui-reusable/card";
import { motion } from "framer-motion";
import Box from "../ui-reusable/box";
import { formatDistanceToNow } from "date-fns";
import { Button } from "../ui-reusable/button";
import {
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Currency,
  Layers,
  Loader2,
  Network,
} from "lucide-react";
import { cn, formattedString } from "@/lib/utils";
import { Link } from "react-router-dom";
import { truncate } from "lodash";
import { includes } from "lodash";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import toast from "react-hot-toast";

JobCardItem.propTypes = {
  job: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      id: PropTypes.number,
      shiftTiming: PropTypes.string,
      hourlyRate: PropTypes.string,
      workMode: PropTypes.string,
      yearsOfExperience: PropTypes.string,
      short_description: PropTypes.string,
      tags: PropTypes.arrayOf(PropTypes.string),
      createAt: PropTypes.string,
      company: PropTypes.shape({
        logo: PropTypes.string,
        name: PropTypes.string,
        id: PropTypes.number,
      }),
      savedUsers: PropTypes.arrayOf(PropTypes.number),
    })
  ),
  userId: PropTypes.string,
  onJobSave: PropTypes.func,
};

const experienceData = [
  {
    value: "0",
    label: "No experience needed",
  },
  {
    value: "1",
    label: "Fresher",
  },
  {
    value: "2",
    label: "0-2 years",
  },
  {
    value: "3",
    label: "2-4 years",
  },
  {
    value: "5",
    label: "5+ years",
  },
];

function JobCardItem(props) {
  const { job, userId, onJobSave } = props;
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);
  const isSavedByUser = job.savedUsers?.includes(Number(userId));
  const SavedUserIcon = isSavedByUser ? BookmarkCheck : Bookmark;
  const axiosPrivate = useAxiosPrivate();

  const onClickSaveJob = async () => {
    try {
      setIsBookmarkLoading(true);
      const response = await axiosPrivate.post(
        `users/jobs/${job.id}/toggle-save`
      );

      if (response.status === 201) {
        toast.success("Job saved successfully");
      } else {
        toast.error("Job removed from saved");
      }

      // 2. Use the destructured onJobSave directly
      if (onJobSave) {
        onJobSave(); // Changed from props.onJobSave()
      }
    } catch (error) {
      console.log(error);
      toast.error("something went wrong");
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  const getYearsOfExperience = (value) => {
    const experience = experienceData.find((exp) => exp.value === value);
    return experience ? experience.label : "NAH";
  };

  return (
    <motion.div layout>
      <Card>
        <div className="w-full h-full p-4 flex flex-col items-start justify-start gap-y-4 bg-white">
          {/* saved user collection */}
          <Box>
            <p className="text-sm text-muted-foreground">
              {formatDistanceToNow(new Date(job.createAt), {
                addSuffix: true,
              })}
            </p>

            <Button
              variant={"ghost"}
              size={"icon"}
              type="button"
              className="hover:bg-neutral-500"
            >
              {isBookmarkLoading ? (
                <Loader2 className="w-4 h-4 animate-spin"></Loader2>
              ) : (
                <div onClick={onClickSaveJob}>
                  <SavedUserIcon
                    className={cn(
                      "w-4 h-4",
                      isSavedByUser
                        ? "text-emerald-500"
                        : "text-muted-foreground"
                    )}
                  ></SavedUserIcon>
                </div>
              )}
            </Button>
          </Box>
          {/* company detail */}
          <Box className="items-center justify-start gap-x-4">
            <div className="w-12 h-12 min-w-12 min-h-12 border p-2 rounded-md relative flex items-center justify-center overflow-hidden">
              {job.company?.logo && (
                <img
                  alt={job.company?.name}
                  src={job.company?.logo}
                  width={40}
                  height={40}
                  className="object-contain"
                ></img>
              )}
            </div>

            <div className="w-full">
              <p className="text-stone-700 font-semibold text-base w-full truncate">
                {job.title}
              </p>
              <Link
                to={`/company/${job.company?.id}`}
                className="text-xs text-purple-500 w-full truncate"
              >
                {job.company?.name}
              </Link>
            </div>
          </Box>

          {/* job details */}

          <Box>
            {job?.shiftTiming && (
              <div className="text-xs text-muted-foreground flex items-center">
                <BriefcaseBusiness className="w-3 h-3 mr-1"></BriefcaseBusiness>
                {formattedString(job.shiftTiming)}
              </div>
            )}
            {job?.workMode && (
              <div className="text-xs text-muted-foreground flex items-center">
                <Layers className="w-3 h-3 mr-1"></Layers>
                {formattedString(job.workMode)}
              </div>
            )}
            {job?.hourlyRate && (
              <div className="text-xs text-muted-foreground flex items-center">
                <Currency className="w-3 h-3 mr-1"></Currency>
                {`${formattedString(job.hourlyRate)} $/hr`}
              </div>
            )}

            {job?.yearsOfExperience && (
              <div className="text-xs text-muted-foreground flex items-center">
                <Network className="w-3 h-3 mr-1"></Network>
                {formattedString(getYearsOfExperience(job.yearsOfExperience))}
              </div>
            )}
          </Box>

          {job.short_description && (
            <CardDescription className="text-xs">
              {truncate(job.short_description, {
                length: 180,
                omission: "...",
              })}
            </CardDescription>
          )}

          {job.tags.length > 0 && (
            <Box className="flex-wrap justify-start gap-1 ">
              {job.tags.slice(0, 6).map((tag, i) => (
                <p
                  key={i}
                  className="bg-gray-200 text-xs rounded-md px-2 py-[2px] font-semibold text-neutral-600"
                >
                  {tag}
                </p>
              ))}
            </Box>
          )}

          <Box className="gap-2 mt-auto">
            <Link to={`/search/job/${job.id}`} className="w-full">
              <Button
                type="button"
                className="w-full border-purple-500 text-purple-500 hover:bg-transparent hover:text-purple-800"
                variant={"outline"}
              >
                Details
              </Button>
            </Link>

            <div className="w-full">
              <Button
                type="button"
                className=" w-full hover:bg-purple-800 bg-purple-700/90 hover:text-white"
                variant={"outline"}
                onClick={onClickSaveJob}
              >
                {isSavedByUser ? "Saved" : "Save For Later"}
              </Button>
            </div>
          </Box>
        </div>
      </Card>
    </motion.div>
  );
}

export default JobCardItem;
