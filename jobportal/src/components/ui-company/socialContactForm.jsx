import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Globe, Linkedin, Mail, MapPin, Pencil } from "lucide-react";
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

SocialContactForm.propTypes = {
  initialData: PropTypes.shape({
    mail: PropTypes.string,
    website: PropTypes.string,
    linkedIn: PropTypes.string,
    address_line_1: PropTypes.string,
    address_line_2: PropTypes.string,
    city: PropTypes.string,
    state: PropTypes.string,
    zipcode: PropTypes.string,
  }),
  companyId: PropTypes.string,
};

const formSchema = z.object({
  mail: z.string().min(1, { message: "mail is required" }),
  website: z.string().min(1, { message: "website is required" }),
  linkedIn: z.string().min(1, { message: "linkedIn is required" }),
  address_line_1: z.string().min(1, { message: "address_line_1 is required" }),
  address_line_2: z.string().min(1, { message: "address_line_2 is required" }),
  city: z.string().min(1, { message: "city is required" }),
  state: z.string().min(1, { message: "state is required" }),
  zipcode: z.string().min(1, { message: "zipcode is required" }),
});

function SocialContactForm(props) {
  const { initialData, companyId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const UPDATECOMPANY_URL = `/admin/companies/${companyId}`;
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    setErrMsg("");
  }, [
    initialData.mail,
    initialData.website,
    initialData.linkedIn,
    initialData.address_line_1,
    initialData.address_line_2,
    initialData.city,
    initialData.state,
    initialData.zipcode,
  ]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mail: initialData?.mail || "",
      website: initialData?.website || "",
      linkedIn: initialData?.linkedIn || "",
      address_line_1: initialData?.address_line_1 || "",
      address_line_2: initialData?.address_line_2 || "",
      city: initialData?.city || "",
      state: initialData?.state || "",
      zipcode: initialData?.zipcode || "",
    },
  });

  const { isSubmitting, isValid } = form.formState;

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATECOMPANY_URL,
        {
          mail: values.mail,
          website: values.website,
          linkedIn: values.linkedIn,
          address_line_1: values.address_line_1,
          address_line_2: values.address_line_2,
          city: values.city,
          state: values.state,
          zipcode: values.zipcode,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Company contact updated");
        form.reset({
          mail: values.mail,
          website: values.website,
          linkedIn: values.linkedIn,
          address_line_1: values.address_line_1,
          address_line_2: values.address_line_2,
          city: values.city,
          state: values.state,
          zipcode: values.zipcode,
        });
        toggleEditing();
        if (props.onSuccess) {
          props.onSuccess();
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update contact";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Social Contact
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
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-3">
              {initialData.mail && (
                <div className="text-sm text-neutral-500 flex items-center w-full truncate">
                  <Mail className="w-3 h-3 mr-2"></Mail>
                  {initialData.mail}
                </div>
              )}
              {initialData.linkedIn && (
                <Link
                  to={initialData.linkedIn}
                  className="text-sm text-neutral-500 flex items-center w-full truncate"
                >
                  <Linkedin className="w-3 h-3 mr-2"></Linkedin>
                  {initialData.linkedIn}
                </Link>
              )}
              {initialData.website && (
                <Link
                  to={initialData.website}
                  className="text-sm text-neutral-500 flex items-center w-full truncate"
                >
                  <Globe className="w-3 h-3 mr-2"></Globe>
                  {initialData.website}
                </Link>
              )}

              <div className="col-span-3">
                {initialData.address_line_1 && (
                  <div className="flex items-center gap-2 justify-start">
                    <MapPin className="w-3 h-3 mr-2"></MapPin>
                    <div>
                      <p className="text-sm text-neutral-500">
                        {initialData.address_line_1},
                        {initialData.address_line_2}
                      </p>
                      <p className="text-sm text-neutral-500">
                        {initialData.city},{initialData.state}-{""}
                        {initialData.zipcode}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="mail"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="Mail: 'sample@gmail.com'"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="Website: 'https://company.com'"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="linkedIn"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder="LinkedIn: 'https://linkedin.in/something"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address_line_1"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      disabled={isSubmitting}
                      placeholder="Address line 1"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address_line_2"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      disabled={isSubmitting}
                      placeholder="Address line 2"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-2">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        disabled={isSubmitting}
                        placeholder="City"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        disabled={isSubmitting}
                        placeholder="State"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="zipcode"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        disabled={isSubmitting}
                        placeholder="Zipcode"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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

export default SocialContactForm;
