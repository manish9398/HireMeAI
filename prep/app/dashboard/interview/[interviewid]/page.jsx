"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Webcam from "react-webcam";
import { Lightbulb, WebcamIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

function Interview() {
  const params = useParams();
  const interviewId = params?.interviewid;

  const [interviewData, setInterviewData] = useState(null);
  const [webCamEnabled, setWebCamEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!interviewId) return;

    const fetchInterview = async () => {
      try {
        console.log("Fetching interview:", interviewId);

        const res = await fetch(`/api/interview/${interviewId}`);

        if (!res.ok) {
          throw new Error("Failed to fetch interview");
        }

        const data = await res.json();
        console.log("API result:", data);

        if (data && data.length > 0) {
          setInterviewData(data[0]);
        }

      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [interviewId]);

  if (loading) {
    return <div className="p-10 text-center">Loading interview...</div>;
  }

  return (
    <div className="my-10">
      <h2 className="font-bold text-2xl">Let's Get Started</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* LEFT SIDE */}
        <div className="flex flex-col my-5 gap-5">

          <div className="flex flex-col p-5 rounded-lg border gap-5">
            <h2 className="text-lg">
              <strong>Job Role:</strong> {interviewData?.jobPosition}
            </h2>

            <h2 className="text-lg">
              <strong>Job Description:</strong> {interviewData?.jobDescription}
            </h2>

            <h2 className="text-lg">
              <strong>Years of Experience:</strong> {interviewData?.jobExperience}
            </h2>
          </div>

          <div className="p-5 border rounded-lg border-yellow-300 bg-yellow-100">
            <h2 className="flex gap-2 items-center text-yellow-600">
              <Lightbulb />
              <strong>Information</strong>
            </h2>

            <p className="mt-3 text-yellow-600">
              {process.env.NEXT_PUBLIC_INFORMATION}
            </p>
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col items-center justify-center">

          {webCamEnabled ? (
            <Webcam
              mirrored
              onUserMedia={() => setWebCamEnabled(true)}
              onUserMediaError={() => setWebCamEnabled(false)}
              style={{ height: 300, width: 300 }}
            />
          ) : (
            <>
              <WebcamIcon className="h-72 w-full my-7 p-20 bg-secondary rounded-lg border" />

              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setWebCamEnabled(true)}
              >
                Enable Web Cam and Microphone
              </Button>
            </>
          )}

        </div>
      </div>

      <div className="flex justify-end items-end mt-10">
        <Link href={`/dashboard/interview/${interviewId}/start`}>
          <Button>Start Interview</Button>
        </Link>
      </div>
    </div>
  );
}

export default Interview;