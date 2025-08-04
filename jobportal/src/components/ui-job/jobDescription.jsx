import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Copy, Lightbulb, Loader2, Pencil } from "lucide-react";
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
import EditorMode from "../ui-reusable/editor";
import PreviewMode from "../ui-reusable/preview";

JobDescription.propTypes = {
  initialData: PropTypes.shape({
    description: PropTypes.string, // Assuming description is relevant for this form
  }),
  jobId: PropTypes.string,
};

const formSchema = z.object({
  description: z.string().min(1),
});

function JobDescription(props) {
  const { initialData, jobId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const [rollname, setRollname] = useState("");
  const [skills, setSkills] = useState("");
  const [isPrompting, setIsPrompting] = useState(false);
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const axiosPrivate = useAxiosPrivate();
  const [generatedText, setGeneratedText] = useState("");
  const [aiValue, setAiValue] = useState();
  useEffect(() => {
    setErrMsg("");
  }, [initialData.description]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: initialData?.description || "",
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
        const lines = chunk.split("\n");

        lines.forEach((line) => {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.replace("data: ", ""));
              generated += data.text;
              // Only update the AI preview state
              setAiValue((prev) => prev + data.text);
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
        { description: values.description },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job short description updated");
        // Update local state with converted string value
        form.reset({ description: values.description });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            description: values.description,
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
      setAiValue("");
      const customPrompt = `Could you please draft a job requirements document for the position of ${rollname}? The job description should include roles & responsibilities, key features, and details about the role. The required skills should include proficiency in ${skills}. Additionally, you can list any optional skill related to job.Just get to the point no need for introduction like "Okay, here is a draft Job ...."`;

      const result = await generateContent(customPrompt);
      const cleanedText = result
        .replace(/^'|'$/g, "")
        .replace(/[\*\#]/g, "")
        .trim();

      // Update only the AI preview state
      setAiValue(cleanedText);
    } catch (err) {
      toast.error(err.message || "Failed to generate description");
    } finally {
      setIsPrompting(false);
    }
  };
  const onCopy = () => {
    navigator.clipboard.writeText(aiValue);
    toast.success("Copied to clipbroad");
  };

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job Description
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
        <div
          className={cn(
            "text-sm mt-2",
            !initialData.description && "text-neutral-500 italic"
          )}
        >
          {!initialData.description && "No Description"}
          {initialData.description && (
            <PreviewMode value={initialData.description}></PreviewMode>
          )}
        </div>
      )}

      {isEditing && (
        <>
          <div className="flex items-center gap-2 my-2">
            <input
              type="text"
              placeholder="e.g 'Full-stack developer'"
              value={rollname}
              onChange={(e) => setRollname(e.target.value)}
              className="w-full p-2 rounded-md border border-black"
            />
            <input
              type="text"
              placeholder="Required Skill Sets"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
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
            Note: Profession name & Required skill delimetted by comma
          </p>

          {aiValue && (
            <div className="w-full h-96 rounded-md bg-white overflow-y-scroll p-3 relative mt-4 text-muted-foreground">
              {aiValue}
              <div className="absolute top-3 right-3 flex gap-2">
                <Button
                  className="bg-black text-white"
                  variant={"outline"}
                  size={"icon"}
                  onClick={onCopy}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mt-4"
            >
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <EditorMode {...field}></EditorMode>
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

export default JobDescription;
