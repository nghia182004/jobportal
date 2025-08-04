import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { File, ImageIcon, Pencil } from "lucide-react";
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
import AttachmentUpload from "../ui-reusable/attachment-upload";

AttachmentsForm.propTypes = {
  initialData: PropTypes.shape({
    attachments: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string,
        name: PropTypes.string,
      })
    ),
  }),
  jobId: PropTypes.string,
};
const formSchema = z.object({
  attachments: z.array(
    z.object({
      name: z.string().min(1),
      url: z.string().min(1),
    })
  ),
});

function AttachmentsForm(props) {
  const { initialData, jobId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    setErrMsg("");
  }, [initialData.attachments]);

  // Assuming initialData is available and has type of any
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      attachments: initialData.attachments || [],
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { attachments: values.attachments },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Attachments updated successfully");
        // Update local state with full attachment objects from response
        form.reset({ attachments: response.data.attachments });
        toggleEditing();
        if (props.onSuccess) props.onSuccess();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update attachments";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job Attachments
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

      {!isEditing && (
        <>
          {initialData.attachments.map((item) => (
            <div
              key={item.url}
              className="flex items-center p-3 w-full bg-purple-100 border-purple-200 border text-purple-700 reounded-md"
            >
              <File className="w-4 h-4 mr-2"></File>
              <p className="text-xs w-full truncate">{item.name}</p>
            </div>
          ))}
        </>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="attachments"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <AttachmentUpload
                      value={field.value}
                      disabled={isSubmitting}
                      onChange={(attachments) =>
                        field.onChange(attachments.map((item) => item))
                      }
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

export default AttachmentsForm;
