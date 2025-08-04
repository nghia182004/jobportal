import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { ImageIcon, Pencil } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui-reusable/form";
import { Input } from "../ui-reusable/input";
import toast from "react-hot-toast";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import CoverImageUpload from "../ui-reusable/cover-img-upload";

CoverImageForm.propTypes = {
  initialData: PropTypes.shape({
    coverImage: PropTypes.string,
  }),
  companyId: PropTypes.string,
};

const formSchema = z.object({
  coverImage: z.string(),
});

function CoverImageForm(props) {
  const { initialData, companyId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATECOMPANY_URL = `/admin/companies/${companyId}`;
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    setErrMsg("");
  }, [initialData.coverImage]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      coverImage: initialData?.coverImage || "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATECOMPANY_URL,
        { coverImage: values.coverImage || null },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Image updated successfully");
        form.reset({ coverImage: values.coverImage });
        toggleEditing();
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update coverImage";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Cover Image
        <Button onClick={toggleEditing} variant="ghost">
          {isEditing ? (
            <>Cancel</>
          ) : (
            <>
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </>
          )}
        </Button>
      </div>

      {!isEditing &&
        (!initialData.coverImage ? (
          <div className="flex items-center justify-center h-60 bg-neutral-200 rounded-md">
            <ImageIcon className="h-10 w-10 text-neutral-500"></ImageIcon>
          </div>
        ) : (
          <div className="relative w-full h-60 aspect-video mt-2">
            <img
              alt="Cover Image"
              className="w-full h-full object-contain"
              src={initialData?.coverImage}
            ></img>
          </div>
        ))}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="coverImage"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <CoverImageUpload
                      value={field.value}
                      disabled={isSubmitting}
                      onChange={(url) => field.onChange(url)}
                      onRemove={() => field.onChange("")}
                      onSuccess={() => setRefreshCount((prev) => prev + 1)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-x-2">
              <Button
                className="bg-black text-white"
                disabled={!isValid || isSubmitting}
                type="submit"
              >
                Save
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
}

export default CoverImageForm;
