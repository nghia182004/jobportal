import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import {
  File,
  ImageIcon,
  Loader2,
  Pencil,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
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
import ResumeUpload from "../ui-reusable/resume-upload";
import { cn } from "@/lib/utils";

ResumesForm.propTypes = {
  initialData: PropTypes.shape({
    resumes: PropTypes.arrayOf(
      PropTypes.shape({
        // Add validation
        url: PropTypes.string,
        name: PropTypes.string,
      })
    ),
    activeResumeId: PropTypes.string,
  }),
  userId: PropTypes.string, // Enforce required
};
const formSchema = z.object({
  resumes: z.array(
    z.object({
      name: z.string().min(1),
      url: z.string().min(1),
    })
  ),
});

function ResumesForm(props) {
  const { initialData, userId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEUSER_URL = `/users/user/${userId}`;
  const axiosPrivate = useAxiosPrivate();
  const [isActiveResumeId, setIsActiveResumeId] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setErrMsg("");
  }, [initialData.resumes]);

  // Assuming initialData is available and has type of any
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumes: [], // Start with empty, populate via reset
    },
  });
  useEffect(() => {
    if (initialData?.resumes) {
      form.reset({ resumes: initialData.resumes });
      setLoading(false);
    }
  }, [initialData, form]);

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEUSER_URL,
        { resumes: values.resumes },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Resumes updated successfully");
        // Update local state with full attachment objects from response
        form.reset({ resumes: response.data.resumes });
        toggleEditing();
        if (props.onSuccess) props.onSuccess();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update resumes";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  const setActiveResumeId = async (resumeId) => {
    try {
      setIsActiveResumeId(resumeId);

      const response = await axiosPrivate.patch(
        UPDATEUSER_URL,
        { activeResumeId: parseInt(resumeId) }, // Remove .activeResumeId from here
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Resume activated successfully");
        // Update parent component's state through props instead of form reset
        if (props.onSuccess) props.onSuccess();
      }
    } catch (err) {
      // Error handling
    } finally {
      setIsActiveResumeId(null);
    }
  };

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4 flex-1 w-full">
      <div className="font-medium flex items-center justify-between">
        Your Resumes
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
          <div className="space-y-2">
            <div>
              {" "}
              {(initialData.resumes || []).map((item) => (
                <div className="grid grid-cols-12 gap-2" key={item.id}>
                  <div
                    className="flex items-center p-3 w-full bg-purple-100 border-purple-200 border text-purple-700 rounded-md col-span-10"
                    key={item.url}
                  >
                    <File className="w-4 h-4 mr-2"></File>
                    <p className="text-xs w-full truncate">{item.name}</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-start gap-2">
                    {isActiveResumeId === item.id ? (
                      <>
                        <div className="flex items-center justify-center w-full">
                          <Loader2 className="w-4 h-4 animate-spin"></Loader2>
                        </div>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          variant={"ghost"}
                          className={cn(
                            "flex items-center justify-center hover:bg-neutral-200 hover:text-black",
                            initialData.activeResumeId === item.id
                              ? "text-emerald-500"
                              : "text-red-500"
                          )}
                          onClick={() => setActiveResumeId(item.id)}
                        >
                          <p>
                            {initialData.activeResumeId === item.id
                              ? "Live"
                              : "Activate"}
                          </p>

                          {initialData.activeResumeId === item.id ? (
                            <ShieldCheck className="w-4 h-4 ml-0"></ShieldCheck>
                          ) : (
                            <ShieldX className="w-4 h-4 ml-0 "></ShieldX>
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="resumes"
              render={({ field }) => {
                console.log("Form field value:", field.value);
                return (
                  <FormItem>
                    <FormControl>
                      <ResumeUpload
                        value={field.value}
                        disabled={isSubmitting}
                        onChange={(resumes) => {
                          console.log("New resumes:", resumes);
                          field.onChange(resumes.map((item) => item));
                        }}
                        onRemove={() => field.onChange("")}
                        onSuccess={() => setRefreshCount((prev) => prev + 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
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

export default ResumesForm;
