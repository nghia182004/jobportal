import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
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
import { cn } from "@/lib/utils";
import Combobox from "../ui-reusable/combobox";

CompanyForm.propTypes = {
  initialData: PropTypes.shape({
    companyId: PropTypes.string, // Assuming companyId is relevant for this form
  }),
  jobId: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.exact({
      label: PropTypes.string,
      value: PropTypes.string,
    })
  ),
};

const formSchema = z.object({
  companyId: z.string().min(1),
});

function CompanyForm(props) {
  const { initialData, jobId, options } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [initialData.companyId]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyId: initialData?.companyId?.toString() || "", // Convert number to string
    },
  });

  const { isSubmitting, isValid } = form.formState;
  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { companyId: parseInt(values.companyId) },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job category updated");
        // Update local state with converted string value
        form.reset({ companyId: values.companyId });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            companyId: values.companyId,
          });
        }
        toggleEditing();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update category";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  const selectedOption = options.find(
    (option) => option.value === initialData.companyId?.toString()
  );

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job Created by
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
            !initialData?.companyId && "text-neutral italic"
          )}
        >
          {selectedOption?.label || "No Company"}
        </p>
      )}

      {isEditing && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="companyId"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Combobox
                      heading="Companies"
                      options={options}
                      {...field}
                      onChange={(value) => {
                        field.onChange(value);
                        form.trigger("companyId"); // Manually trigger validation
                      }}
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

export default CompanyForm;
