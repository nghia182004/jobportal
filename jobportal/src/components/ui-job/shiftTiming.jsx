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

ShiftTimingForm.propTypes = {
  initialData: PropTypes.shape({
    shiftTiming: PropTypes.string,
  }),
  jobId: PropTypes.string,
};
const defaultShiftOptions = [
  { value: "full-time", label: "Full Time" },
  { value: "part-time", label: "Part Time" },
  { value: "contract", label: "Contract" },
];
let options = [
  {
    value: "full-time",
    label: "full time",
  },
  {
    value: "part-time",
    label: "part time",
  },
  {
    value: "contract",
    label: "contract",
  },
];

const formSchema = z.object({
  shiftTiming: z.string().min(1),
});

function ShiftTimingForm(props) {
  const {
    initialData,
    jobId,
    options = defaultShiftOptions, // Add default value
  } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [initialData.shiftTiming]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shiftTiming: initialData?.shiftTiming || "",
    },
  });

  const { isSubmitting, isValid } = form.formState;
  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { shiftTiming: values.shiftTiming },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job time shifting updated");

        form.reset({ shiftTiming: values.shiftTiming });

        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            shiftTiming: values.shiftTiming,
          });
        }
        toggleEditing();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update time shifting";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  const selectedOption = options.find(
    (option) => option.value === initialData.shiftTiming
  );

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job Shift Timming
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
            !initialData?.shiftTiming && "text-neutral italic"
          )}
        >
          {selectedOption?.label || "No Timing"}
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
              name="shiftTiming"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Combobox
                      heading="Time Shifting"
                      options={options}
                      {...field}
                      onChange={(value) => {
                        field.onChange(value);
                        form.trigger("shiftTiming"); // Manually trigger validation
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

export default ShiftTimingForm;
