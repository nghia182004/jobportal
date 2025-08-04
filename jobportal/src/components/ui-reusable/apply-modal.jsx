import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import Modal from "./modal";
import Box from "./box";
import { Label } from "./label";
import { Link } from "react-router-dom";
import { Button } from "./button";

ApplyModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  loading: PropTypes.bool,
  userInfo: PropTypes.shape({
    username: PropTypes.string,
    contact: PropTypes.string,
    gmail: PropTypes.string,
    resumes: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string,
        name: PropTypes.string,
      })
    ),
    appliedJobs: PropTypes.arrayOf(
      PropTypes.shape({
        userId: PropTypes.string,
        jobId: PropTypes.string,
      })
    ),
    activeResumeId: PropTypes.string,
  }),
};

function ApplyModal(props) {
  const { isOpen, onClose, onConfirm, loading, userInfo } = props;

  if (!userInfo) return <div>Loading user details...</div>;

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <Modal
      title="Are you sure?"
      description="This action cannot be undone"
      isOpen={isOpen}
      onClose={onClose}
    >
      <Box>
        <div className="grid grid-cols-2 gap-2 w-full">
          <label className="p-3 border rounded-md">{userInfo?.username}</label>
          <label className="p-3 border rounded-md">{userInfo?.contact}</label>
          <label className="p-3 border rounded-md col-span-2">
            {userInfo?.gmail}
          </label>
          <label className="p-3 border rounded-md col-span-2 flex items-center gap-2 whitespace-nowrap">
            Your Active Resume:{" "}
            <span className="text-purple-700 w-full truncate">
              {
                userInfo?.resumes?.find(
                  (resume) => resume.id === userInfo?.activeResumeId
                )?.name
              }
            </span>
          </label>

          <div className="col-span-2 flex items-center justify-end text-sm text-muted-foreground">
            Change your details
            <Link to={"/user"} className="text-purple-700 ml-2">
              over here
            </Link>
          </div>
        </div>
      </Box>

      <div className="pt-6 space-x-2 flex items-center justify-end w-full">
        <Button
          type="button"
          disabled={loading}
          variant={"outline"}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={loading}
          variant={"outline"}
          onClick={onConfirm}
          className="bg-purple-700 hover:bg-purple-800 text-white"
        >
          Continue
        </Button>
      </div>
    </Modal>
  );
}

export default ApplyModal;
