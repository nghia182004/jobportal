import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Lightbulb, Loader2, Pencil } from "lucide-react";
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
import { Textarea } from "../ui-reusable/textarea";

ShortDescription.propTypes = {
  initialData: PropTypes.shape({
    short_description: PropTypes.string, // Assuming short_description is relevant for this form
  }),
  jobId: PropTypes.string,
};

const formSchema = z.object({
  short_description: z.string().min(1),
});

function ShortDescription(props) {
  const { initialData, jobId, options } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isPrompting, setIsPrompting] = useState(false);
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();
  const [generatedText, setGeneratedText] = useState("");
  useEffect(() => {
    setErrMsg("");
  }, [initialData.short_description]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      short_description: initialData?.short_description || "",
    },
  });
  const generateContent = async (promptText) => {
    try {
      const response = await fetch(
        "https://myjobportalapi-ajbbfycyfyc4d6c2.eastus-01.azurewebsites.net/generate/ai",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
          body: JSON.stringify({ prompt: promptText }),
        }
      );

      if (!response.ok) throw new Error("Generation failed");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let generated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        // Split the chunk into individual SSE lines
        const lines = chunk.split("\n");

        lines.forEach((line) => {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.replace("data: ", ""));
              generated += data.text;
              // Update both state and form field
              setGeneratedText((prev) => prev + data.text);
              form.setValue("short_description", generated, {
                shouldValidate: true,
              });
            } catch (e) {
              console.error("Error parsing JSON:", e);
            }
          }
        });
      }

      return generated;
    } catch (err) {
      console.error("Generation error:", err);
      throw err;
    }
  };

  const { isSubmitting, isValid } = form.formState;
  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { short_description: values.short_description },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job short description updated");
        // Update local state with converted string value
        form.reset({ short_description: values.short_description });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            short_description: values.short_description,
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

  const handlePromptGeneration = async () => {
    try {
      setIsPrompting(true);
      const customPrompt = `Could you craft a concise job description for a ${prompt} position in fewer than 400 characters?`;
      const result = await generateContent(customPrompt);

      // Clean up the generated text
      const cleanedText = result
        .replace(/\*\*.*?:\*\*/g, "") // Remove bold header
        .replace(/\(\d+ chars\)/i, "") // Remove character count
        .trim();

      // Update form value with cleaned result
      form.setValue("short_description", cleanedText, { shouldValidate: true });
    } catch (err) {
      toast.error(err.message || "Failed to generate description");
    } finally {
      setIsPrompting(false);
    }
  };

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Short Description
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
        <p className="text-neutral-500">{initialData?.short_description}</p>
      )}

      {isEditing && (
        <>
          <div className="flex items-center gap-2 my-2">
            <input
              type="text"
              placeholder="e.g 'Full-stack developer'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-2 rounded-md border border-black"
            />
            {isPrompting ? (
              <>
                <Button className="bg-black text-white">
                  <Loader2 className="w4 h-4 animate-spin"></Loader2>
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="bg-neutral-600 text-white hover:bg-black"
                  onClick={handlePromptGeneration}
                >
                  <Lightbulb className="w4 h-4"></Lightbulb>
                </Button>
              </>
            )}
          </div>
          <p className="text-xs text-muted-foreground text-left">
            Note: Profession name is enough to generate the tags
          </p>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mt-4"
            >
              <FormField
                control={form.control}
                name="short_description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        disabled={isSubmitting}
                        placeholder="short description about the job"
                        value={field.value}
                        onChange={field.onChange}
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
        </>
      )}
    </div>
  );
}

export default ShortDescription;
