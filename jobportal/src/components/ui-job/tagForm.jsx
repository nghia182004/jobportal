import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { z } from "zod";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui-reusable/button";
import { Lightbulb, Loader2, Pencil, X } from "lucide-react";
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

TagForm.propTypes = {
  initialData: PropTypes.shape({
    tags: PropTypes.arrayOf(PropTypes.string), // Changed from string to array
  }),
  jobId: PropTypes.string,
};

const formSchema = z.object({
  tags: z.array(z.string()).min(1),
});

function TagForm(props) {
  const { initialData, jobId, options } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const [prompt, setPrompt] = useState("");
  const [jobTags, setJobTags] = useState(
    Array.isArray(initialData?.tags) ? initialData.tags : []
  );
  const [isPrompting, setIsPrompting] = useState(false);
  const UPDATEJOB_URL = `/admin/jobs/${jobId}`;
  const [customTag, setCustomTag] = useState("");
  const axiosPrivate = useAxiosPrivate();
  const [generatedText, setGeneratedText] = useState("");
  useEffect(() => {
    setErrMsg("");
  }, [initialData.tags]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tags: initialData?.tags || [],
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
              form.setValue("tags", generated, {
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

  useEffect(() => {
    const newTags = Array.isArray(initialData?.tags) ? initialData.tags : [];
    setJobTags(newTags);
    form.reset({ tags: newTags });
  }, [initialData?.tags]);

  const onSubmit = async (values) => {
    try {
      const response = await axiosPrivate.patch(
        UPDATEJOB_URL,
        { tags: values.tags },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Job Tags updated");
        // Update local state with converted string value
        form.reset({ tags: values.tags });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            tags: values.tags,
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

  // Dependency on initialData.tags

  const handlePromptGeneration = async () => {
    try {
      setIsPrompting(true);
      const customPrompt = `Generate an array of top 10 keywords related to the job profession "${prompt}". These keywords should encompass various aspects of the profession, including skills, responsibilities, tools, and technologies commonly associated with it. Aim for a diverse set of keywords that accurately represent the breadth of the profession. Your output should be a list/array of keywords. Just return me the array alone.Return only a plain JSON array without any Markdown formatting or additional text. 
Example: ["skill1", "skill2", "skill3"]`;
      const result = await generateContent(customPrompt);

      const cleanedResult = result
        .replace(/```json/g, "") // Remove starting code block
        .replace(/```/g, "") // Remove ending code block
        .trim();

      try {
        const parsedTags = JSON.parse(cleanedResult);
        if (Array.isArray(parsedTags)) {
          setJobTags((prev) => [...new Set([...prev, ...parsedTags])]);
          form.setValue("tags", parsedTags, { shouldValidate: true });
        }
      } catch (e) {
        console.error("Failed to parse tags:", e);
        toast.error("Failed to parse generated tags");
      }
    } catch (err) {
      toast.error(err.message || "Failed to generate tags");
    } finally {
      setIsPrompting(false);
    }
  };

  const handleTagRemove = (index) => {
    const updatedTags = [...jobTags];
    updatedTags.splice(index, 1);
    setJobTags(updatedTags);
  };

  const handleAddCustomTag = () => {
    if (customTag.trim() && !jobTags.includes(customTag.trim())) {
      const newTags = [...jobTags, customTag.trim()];
      setJobTags(newTags);
      form.setValue("tags", newTags, { shouldValidate: true });
      setCustomTag("");
    }
  };

  return (
    <div className="mt-6 border bg-neutral-100 rounded-md p-4">
      <div className="font-medium flex items-center justify-between">
        Job Tags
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
        <div className="flex items-center flex-wrap gap-2">
          {initialData?.tags?.length > 0 ? (
            initialData.tags.map((tag, index) => (
              <div
                key={index}
                className="text-xs flex items-center gap-1 whitespace-nowrap py-1 px-2 rounded-md bg-purple-100"
              >
                {tag}
              </div>
            ))
          ) : (
            <p>No tags</p>
          )}
        </div>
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

          <div className="flex items-center gap-2 flex-wrap">
            {jobTags.length > 0 ? (
              jobTags.map((tag, index) => (
                <div
                  key={index}
                  className="text-xs flex items-center gap-1 whitespace-nowrap py-1 px-2 rounded-md bg-purple-100"
                >
                  {tag}{" "}
                  {isEditing && (
                    <Button
                      variant={"ghost"}
                      className="p-0 h-auto w-1"
                      onClick={() => handleTagRemove(index)}
                    >
                      <X className="h-3 w-3"></X>
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <p>No Tags</p>
            )}

            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder="Add custom tag"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                className="text-xs py-1 px-2 rounded-md border border-gray-300 w-32"
                onKeyPress={(e) => e.key === "Enter" && handleAddCustomTag()}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddCustomTag}
                disabled={!customTag.trim()}
                className="h-7 px-2"
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <Button
              type="button"
              variant={"outline"}
              onClick={() => {
                setJobTags([]);
                onSubmit({ tags: [] });
              }}
              disabled={isSubmitting}
            >
              Clear All
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              onClick={() => onSubmit({ tags: jobTags })}
              className="bg-black text-white"
            >
              Save
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default TagForm;
