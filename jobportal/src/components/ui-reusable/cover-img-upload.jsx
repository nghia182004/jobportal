import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ImagePlus, Trash } from "lucide-react";
import { Button } from "./button";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import toast from "react-hot-toast";

CoverImageUpload.propTypes = {
  disabled: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  value: PropTypes.string,
};

function CoverImageUpload(props) {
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
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const progressHandler = (progress) => {
        const percent = (progress.loadedBytes / file.size) * 100;
        setProgress(percent);
      };

      // Using axiosPrivate instead of fetch
      const response = await axiosPrivate.post(
        "https://myjobportalapi-ajbbfycyfyc4d6c2.eastus-01.azurewebsites.net/api/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: progressHandler,
          withCredentials: true,
        }
      );

      const { url } = response.data;
      onChange(url);
    } catch (err) {
      console.error("Upload error:", err);
      const errorMessage =
        err.response?.data?.message || err.message || "Upload failed";
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onDelete = async () => {
    try {
      const url = new URL(value);
      const blobName = url.pathname.split("/").pop();

      // Delete from server
      await axiosPrivate.delete(
        `https://myjobportalapi-ajbbfycyfyc4d6c2.eastus-01.azurewebsites.net/api/upload/${blobName}?model=Company&field=coverImage`,
        { withCredentials: true }
      );

      // Update local state
      if (typeof onDeleteRequest === "function") {
        await onDeleteRequest();
      }
      onChange("");
      onRemove();

      if (props.onSuccess) props.onSuccess();
      toast.success("Image deleted successfully");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to delete image";
      toast.error(errorMessage);
      console.error("Delete failed:", err);
    }
  };

  return (
    <div>
      {value ? (
        <>
          <div className="w-full aspect-video relative rounded-md flex items-center justify-center overflow-hidden">
            <img
              className="w-full h-full object-cover"
              alt="Image Cover"
              src={value}
            />
            <div
              className="absolute z-10 top-2 right-2 cursor-pointer"
              onClick={onDelete}
            >
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="bg-red-600 hover:bg-red-800"
              >
                <Trash className="w-4 h-4"></Trash>
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="w-full  aspect-video relative rounded-md flex items-center justify-center overflow-hidden border border-dashed bg-neutral-50">
            {isLoading ? (
              <>
                <p>{`${progress.toFixed(2)}%`}</p>
              </>
            ) : (
              <>
                <label>
                  <div className="w-full h-full flex flex-col gap-2 items-center justify-center cursor-pointer text-neutral-500">
                    <ImagePlus className="w-10 h-10"></ImagePlus>
                    <p>Upload an image</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="w-0 h-0"
                    onChange={onUpload}
                  ></input>
                </label>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default CoverImageUpload;
