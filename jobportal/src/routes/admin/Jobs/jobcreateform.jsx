import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui-reusable/form";
const CREATEJOB_URL = "/admin/create";
import { Input } from "@/components/ui-reusable/input";
import { Link, useNavigate, useRoutes } from "react-router-dom";
import { Button } from "@/components/ui-reusable/button";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import toast from "react-hot-toast";

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
});

function JobcreateForm(props) {
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [errMsg, setErrMsg] = useState("");

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "" },
  });
  useEffect(() => {
    setErrMsg("");
  }, [title]);

  const onSubmit = async (values) => {
    setIsLoading(true);
    setErrMsg("");

    try {
      const response = await axiosPrivate.post(
        CREATEJOB_URL,
        { title: values.title },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 201) {
        navigate(`/admin/jobs/${response.data.id}`); // Redirect to jobs list or wherever appropriate
        toast.success("Job created");
        form.reset();
      }
    } catch (err) {
      if (!err.response) {
        setErrMsg("No server response");
      } else if (err.response.status === 400) {
        setErrMsg("Missing or invalid title");
      } else if (err.response.status === 401) {
        setErrMsg("Unauthorized - please login");
      } else {
        setErrMsg("Job creation failed");
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="max-w-5xl mx-auto flex md:items-center md:justify-center h-full p-6">
      <div>
        <h1 className="text-2xl">Name your job</h1>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8 mt-8"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel
                    className={fieldState.error ? "text-destructive" : ""}
                  >
                    Job Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      disabled={isLoading}
                      placeholder="e.g fullstack"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Role of the job</FormDescription>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-x-2">
              <Link to="/admin/jobs">
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-black text-white"
              >
                {isLoading ? "Submitting..." : "Continue"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default JobcreateForm;
