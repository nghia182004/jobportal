import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { File, FilePlus, ImagePlus, Trash, X } from "lucide-react";
import { Button } from "./button";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { toast } from "sonner";

AttachmentUpload.propTypes = {
  disabled: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  value: PropTypes.arrayOf(
    PropTypes.shape({
      url: PropTypes.string,
      name: PropTypes.string,
    })
  ),
};

function AttachmentUpload(props) {
  const { disabled, onChange, onRemove, value, onDeleteRequest } = props;
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState("");
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }
  const onUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsLoading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("attachments", file);
      });

      const response = await axiosPrivate.post(
        "https://myjobportalapi-ajbbfycyfyc4d6c2.eastus-01.azurewebsites.net/api2/attachments",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      const newAttachments = response.data;
      props.onChange([...props.value, ...newAttachments]);
    } catch (err) {
      // ... error handling
    } finally {
      setIsLoading(false);
    }
  };
  const onDelete = async (attachment) => {
    try {
      // Extract filename from URL
      const filename =
        attachment.filename || attachment.url.split("/").pop().split("?")[0]; // Fallback extraction

      await axiosPrivate.delete(
        `https://myjobportalapi-ajbbfycyfyc4d6c2.eastus-01.azurewebsites.net/api2/attachments/${filename}`,
        {
          withCredentials: true,
        }
      );

      // Remove from local state
      const updatedAttachments = props.value.filter(
        (item) => item.url !== attachment.url
      );
      props.onChange(updatedAttachments);

      toast.success("File deleted successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete file");
      console.error("Delete error:", err);
    }
  };

  return (
    <div>
      <div className="w-full p-2 flex items-center justify-center">
        {isLoading ? (
          <>
            <p>{`${progress.toFixed(2)}%`}</p>
          </>
        ) : (
          <>
            <label className="w-full h-full flex items-center justify-center">
              <div className="flex  gap-2 items-center justify-center cursor-pointer ">
                <FilePlus className="w-3 h-3 mr-2" />
                <p>Add a file</p>
              </div>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.gif,.bmp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf,.odt"
                multiple
                className="w-0 h-0"
                onChange={onUpload}
              />
            </label>
          </>
        )}
      </div>
      <div className="flex-col">
        {value && value.length > 0 ? (
          <>
            <div className="space-y-2">
              {value.map((item) => (
                <div
                  key={item.url}
                  className="flex items-center p-3 w-full bg-purple-100 border-purple-200 border text-purple-700 reounded-md"
                >
                  <File className="w-4 h-4 mr-2"></File>
                  <p className="text-xs w-full truncate">{item.name}</p>
                  <Button
                    type="button"
                    variant={"ghost"}
                    size={"icon"}
                    className="p-1"
                    onClick={() => onDelete(item)}
                  >
                    <X className="w-4 h-4"></X>
                  </Button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p>No attachment</p>
        )}
      </div>
    </div>
  );
}

export default AttachmentUpload;
