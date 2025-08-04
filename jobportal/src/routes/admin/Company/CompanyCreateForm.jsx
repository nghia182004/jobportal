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

const CREATECOMPANY_URL = "/admin/companies/create";

import { Input } from "@/components/ui-reusable/input";
import { Link, useNavigate, useRoutes } from "react-router-dom";
import { Button } from "@/components/ui-reusable/button";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import toast from "react-hot-toast";

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
});

function CompanyCreateForm(props) {
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [errMsg, setErrMsg] = useState("");

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });
  useEffect(() => {
    setErrMsg("");
  }, [name]);

  const onSubmit = async (values) => {
    setIsLoading(true);
    setErrMsg("");

    try {
      const response = await axiosPrivate.post(
        CREATECOMPANY_URL,
        { name: values.name },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 201) {
        navigate(`/admin/companies/${response.data.id}`);
        toast.success("Company created");
        form.reset();
      }
    } catch (err) {
      if (!err.response) {
        setErrMsg("No server response");
      } else if (err.response.status === 400) {
        setErrMsg("Missing or invalid name");
      } else if (err.response.status === 401) {
        setErrMsg("Unauthorized - please login");
      } else {
        setErrMsg("Company creation failed");
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="max-w-5xl mx-auto flex md:items-center md:justify-center h-full p-6">
      <div>
        <h1 className="text-2xl">Name your Company</h1>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8 mt-8"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel
                    className={fieldState.error ? "text-destructive" : ""}
                  >
                    Company Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      disabled={isLoading}
                      placeholder="e.g FPT Software"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Name of the company</FormDescription>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-x-2">
              <Link to="/">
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

export default CompanyCreateForm;
