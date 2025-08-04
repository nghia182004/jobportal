import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Pencil } from "lucide-react";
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
import { Textarea } from "../ui-reusable/textarea";
import { cn } from "@/lib/utils";

DescriptionForm.propTypes = {
  initialData: PropTypes.shape({
    description: PropTypes.string,
  }),
  companyId: PropTypes.string,
};

const formSchema = z.object({
  description: z.string().min(1, { message: "Description is required" }),
});

function DescriptionForm(props) {
  const { initialData, companyId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATECOMPANY_URL = `/admin/companies/${companyId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [initialData.description]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { description: initialData?.description || "" },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATECOMPANY_URL,
        { description: values.description },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Company description updated");
        form.reset({ description: values.description });
        toggleEditing();
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update description";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Description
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
        <p
          className={cn(
            "text-sm mt-2",
            !initialData.description && "text-neutral-500 italic"
          )}
        >
          {initialData.description || "No Description"}
        </p>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      disabled={isSubmitting}
                      placeholder="e.g 'FPT Software'"
                      {...field}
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

export default DescriptionForm;
