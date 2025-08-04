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

CategoryForm.propTypes = {
  initialData: PropTypes.shape({
    categoryId: PropTypes.string, // Assuming categoryId is relevant for this form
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
  categoryId: z.string().min(1),
});

function CategoryForm(props) {
  const { initialData, jobId, options } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [initialData.categoryId]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      categoryId: initialData?.categoryId?.toString() || "", // Convert number to string
    },
  });

  const { isSubmitting, isValid } = form.formState;
  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { categoryId: parseInt(values.categoryId) },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job category updated");
        // Update local state with converted string value
        form.reset({ categoryId: values.categoryId });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            categoryId: values.categoryId,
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
    (option) => option.value === initialData.categoryId?.toString()
  );

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job category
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
            !initialData?.categoryId && "text-neutral italic"
          )}
        >
          {selectedOption?.label || "No Category"}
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
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Combobox
                      heading="Categories"
                      options={options}
                      {...field}
                      onChange={(value) => {
                        field.onChange(value);
                        form.trigger("categoryId"); // Manually trigger validation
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

export default CategoryForm;
