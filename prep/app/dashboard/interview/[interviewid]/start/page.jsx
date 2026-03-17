"use client";

import React, { useState, useEffect } from "react";
import QuestionsSection from "./_component/QuestionsSection";
import RecordAnswerSection from "./_component/RecordAnswerSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams } from "next/navigation";

function StartInterview() {

  const params = useParams();
  const interviewId = params?.interviewid;

  const [interviewData, setInterviewData] = useState(null);
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  useEffect(() => {
    if (!interviewId) return;
    GetInterviewDetails();
  }, [interviewId]);

  const GetInterviewDetails = async () => {
    try {

      const res = await fetch(`/api/interview/${interviewId}`);

      if (!res.ok) {
        throw new Error("Failed to fetch interview");
      }

      const result = await res.json();

      if (result && result.length > 0) {

        const jsonMockResp = JSON.parse(result[0].jsonMockResp);

        setMockInterviewQuestion(jsonMockResp);
        setInterviewData(result[0]);
      }

    } catch (error) {
      console.error("Failed to fetch interview details:", error);
    }
  };

  return (
    <div>

      <div className="grid grid-cols-1 md:grid-cols-2">

        {/* Questions */}
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />

        {/* Recording */}
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interviewData}
        />

      </div>

      <div
        className="flex justify-end gap-8 relative"
        style={{ marginTop: -55 }}
      >

        {activeQuestionIndex > 0 && (
          <Button
            onClick={() =>
              setActiveQuestionIndex(activeQuestionIndex - 1)
            }
          >
            Previous Question
          </Button>
        )}

        {activeQuestionIndex != mockInterviewQuestion?.length - 1 && (
          <Button
            onClick={() =>
              setActiveQuestionIndex(activeQuestionIndex + 1)
            }
          >
            Next Question
          </Button>
        )}

        {activeQuestionIndex == mockInterviewQuestion?.length - 1 && (
          <Link
            href={`/dashboard/interview/${interviewData?.mockId}/feedback`}
          >
            <Button>End Interview</Button>
          </Link>
        )}

      </div>

    </div>
  );
}

export default StartInterview;