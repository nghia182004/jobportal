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

WhyJoinUsForm.propTypes = {
  initialData: PropTypes.shape({
    whyJoinUs: PropTypes.string, // Assuming whyJoinUs is relevant for this form
  }),
  companyId: PropTypes.string,
};

const formSchema = z.object({
  whyJoinUs: z.string().min(1),
});

function WhyJoinUsForm(props) {
  const { initialData, companyId } = props;
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const [companyname, setCompanyname] = useState("");
  const [isPrompting, setIsPrompting] = useState(false);
  const UPDATECOMPANY_URL = `/admin/companies/${companyId}`;
  const axiosPrivate = useAxiosPrivate();
  const [generatedText, setGeneratedText] = useState("");
  const [aiValue, setAiValue] = useState();
  useEffect(() => {
    setErrMsg("");
  }, [initialData.whyJoinUs]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      whyJoinUs: initialData?.whyJoinUs || "",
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
        UPDATECOMPANY_URL,
        { whyJoinUs: values.whyJoinUs },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (response.status === 200) {
        toast.success("Company whyJoinUs updated");
        // Update local state with converted string value
        form.reset({ whyJoinUs: values.whyJoinUs });
        // Update parent state with converted values
        if (props.onSuccess) {
          props.onSuccess({
            ...response.data,
            whyJoinUs: values.whyJoinUs,
          });
        }
        toggleEditing();
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update why-join-us";
      toast.error(errorMessage);
    }
  };

  const toggleEditing = () => setIsEditing((current) => !current);

  const handlePromptGeneration = async () => {
    try {
      setIsPrompting(true);
      setAiValue("");
      const customPrompt = `Create a compelling "Why join us" content piece for ${companyname}. Highlight the unique opportunities, benefits, and experiences that ${companyname} offers to its users. Emphasize the platform's value proposition, such as access to a vast music library, personalized recommendations, exclusive content, community features, and career opportunities for musicians and creators. Tailor the content to attract potential users and illustrate why ${companyname} stands out among other music streaming platforms.Just get to the point no need for introduction like "Okay, here is .... or Here's a "Why Join Us" piece ...."`;

      const result = await generateContent(customPrompt);
      const cleanedText = result
        .replace(/^'|'$/g, "")
        .replace(/[\*\#]/g, "")
        .trim();

      // Update only the AI preview state
      setAiValue(cleanedText);
    } catch (err) {
      toast.error(err.message || "Failed to generate whyJoinUs");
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
        Why you should join us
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
            !initialData.whyJoinUs && "text-neutral-500 italic"
          )}
        >
          {!initialData.whyJoinUs && "No reason at all"}
          {initialData.whyJoinUs && (
            <PreviewMode value={initialData.whyJoinUs}></PreviewMode>
          )}
        </div>
      )}

      {isEditing && (
        <>
          <div className="flex items-center gap-2 my-2">
            <input
              type="text"
              placeholder="e.g 'Fpt Software'"
              value={companyname}
              onChange={(e) => setCompanyname(e.target.value)}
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
            Note: Type the company name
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
                name="whyJoinUs"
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

export default WhyJoinUsForm;
