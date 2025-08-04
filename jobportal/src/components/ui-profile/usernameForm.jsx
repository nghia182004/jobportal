import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Pencil, UserCircle } from "lucide-react";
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
import Box from "../ui-reusable/box";
import { cn } from "@/lib/utils";

UserNameForm.propTypes = {
  initialData: PropTypes.shape({
    username: PropTypes.string,
  }),
  userId: PropTypes.string,
  onSuccess: PropTypes.func,
};

const formSchema = z.object({
  username: z.string().min(1, { message: "Username is required" }),
});

function UserNameForm(props) {
  const { initialData, userId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATEUSER_URL = `/users/user/${userId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [initialData?.username]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: initialData?.username || "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEUSER_URL,
        { username: values.username },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("User username updated, please reset the page");
        form.reset({ username: values.username });
        toggleEditing();
        if (props.onSuccess) {
          props.onSuccess(); // This will trigger the parent refresh
        }
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update username";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  return (
    <Box>
      {!isEditing && (
        <div
          className={cn(
            "text-lg mt-2 flex items-center gap-2",
            !initialData?.username && "text-neutral-500 italic"
          )}
        >
          <UserCircle className="w-4 h-4 mr-2"></UserCircle>
          {initialData?.username ? initialData.username : "No username"}
        </div>
      )}
      {isEditing && (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-center gap-2 flex-1"
          >
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="e.g 'Your name'"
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

      <Button onClick={toggleEditing} variant={"ghost"} type="button">
        {isEditing ? (
          <>Cancel</>
        ) : (
          <>
            <Pencil className="h-4 w-4 mr-2"></Pencil>
            Edit
          </>
        )}
      </Button>
    </Box>
  );
}

export default UserNameForm;
