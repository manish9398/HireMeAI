"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { chatSession } from "@/utils/GeminiAIModel";
import { LoaderCircle } from "lucide-react";

import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { user } = useUser();

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!jobPosition || !jobDescription || !jobExperience) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const InputPrompt = `
      Job Position: ${jobPosition}
      Job Description: ${jobDescription}
      Years Of Experience: ${jobExperience}

      Generate ${
        process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT
      } interview questions with answers.

      Return ONLY a JSON array like this:
      [
        { "question": "...", "answer": "..." }
      ]
      `;

      let result;

      try {
        result = await chatSession.sendMessage(InputPrompt);
      } catch (apiError) {
        console.error("Gemini API error:", apiError);
        alert("AI service is busy. Please try again in a few seconds.");
        setLoading(false);
        return;
      }

      let MockJsonResp = result.response.text();

      // remove markdown
      MockJsonResp = MockJsonResp
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      // extract JSON array safely
      const start = MockJsonResp.indexOf("[");
      const end = MockJsonResp.lastIndexOf("]");

      if (start === -1 || end === -1) {
        throw new Error("Invalid AI response format");
      }

      MockJsonResp = MockJsonResp.substring(start, end + 1);

      let parsed;

      try {
        parsed = JSON.parse(MockJsonResp);
      } catch (jsonError) {
        console.error("JSON parse error:", jsonError);
        alert("AI response format error. Please try again.");
        setLoading(false);
        return;
      }

      console.log("AI Questions:", parsed);

      const mockId = uuidv4();

      const res = await fetch("/api/interview/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mockId: mockId,
          jsonMockResp: MockJsonResp,
          jobPosition: jobPosition,
          jobDescription: jobDescription,
          jobExperience: jobExperience,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("DD-MM-YYYY"),
        }),
      });

      const data = await res.json();

      if (data.success) {
        setOpenDialog(false);
        router.push("/dashboard/interview/" + mockId);
      } else {
        console.error("Database error:", data.error);
        alert("Failed to save interview");
      }
    } catch (error) {
      console.error("Error generating interview:", error);
      alert("Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all"
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="text-lg text-center">+ Add New</h2>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your job interviewing
            </DialogTitle>

            <DialogDescription>
              Provide job role, description and experience.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit}>
            <div>
              <div className="mt-7 my-4">
                <label>Job Role / Position</label>

                <Input
                  placeholder="Ex: Full Stack Developer"
                  value={jobPosition}
                  required
                  onChange={(e) => setJobPosition(e.target.value)}
                />
              </div>

              <div className="my-4">
                <label>Job Description / Tech Stack</label>

                <Textarea
                  placeholder="React, Node, MongoDB"
                  value={jobDescription}
                  required
                  onChange={(e) => setJobDesc(e.target.value)}
                />
              </div>

              <div className="my-4">
                <label>Years Of Experience</label>

                <Input
                  type="number"
                  placeholder="2"
                  value={jobExperience}
                  required
                  onChange={(e) => setJobExperience(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-5 justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <LoaderCircle className="animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  "Start Interview"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;