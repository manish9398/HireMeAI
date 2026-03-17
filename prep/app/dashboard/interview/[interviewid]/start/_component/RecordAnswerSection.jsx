"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Webcam from "react-webcam";
import { Mic, StopCircle } from "lucide-react";
import { toast } from "sonner";
import { chatSession } from "@/utils/GeminiAIModel";
import { useUser } from "@clerk/nextjs";
import moment from "moment";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
}) {
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);

  const { user } = useUser();

  /* Initialize Speech Recognition */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast("Speech recognition not supported");
      return;
    }

    const recognitionInstance = new SpeechRecognition();

    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = "en-US";

    recognitionInstance.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      console.log("Transcript:", transcript);
      setUserAnswer(transcript);
    };

    recognitionInstance.onerror = () => {
      toast("Microphone error. Allow mic access.");
    };

    recognitionInstance.onend = () => {
      setIsRecording(false);
    };

    setRecognition(recognitionInstance);
  }, []);

  /* Start / Stop Recording */
  const StartStopRecording = () => {
    if (!recognition) return;

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      setUserAnswer("");
      recognition.start();
      setIsRecording(true);
    }
  };

  /* Save after stop */
  useEffect(() => {
    if (!isRecording && userAnswer.length > 10) {
      SaveUserAnswer();
    }
  }, [isRecording]);

  /* Save Answer via API */
  const SaveUserAnswer = async () => {
    try {
      setLoading(true);

      const feedbackPrompt = `
Question: ${mockInterviewQuestion?.[activeQuestionIndex]?.question}

User Answer: ${userAnswer}

Give rating out of 10 and short feedback.

Return JSON:
{
 "rating": number,
 "feedback": "text"
}
`;

      const result = await chatSession.sendMessage(feedbackPrompt);

      let rawText = result.response.text();
      rawText = rawText.replace("```json", "").replace("```", "").trim();

      const JsonFeedbackResp = JSON.parse(rawText);

      console.log("AI Feedback:", JsonFeedbackResp);

      /* ✅ CALL API (NOT DB DIRECTLY) */
      await fetch("/api/save-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion?.[activeQuestionIndex]?.question,
          correctAns: mockInterviewQuestion?.[activeQuestionIndex]?.answer,
          userAns: userAnswer,
          feedback: JsonFeedbackResp?.feedback,
          rating: JsonFeedbackResp?.rating,
          userEmail: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("DD-MM-YYYY"),
        }),
      });

      toast("Answer saved & feedback generated ✅");

      setUserAnswer("");
    } catch (error) {
      console.error(error);
      toast("Error generating feedback");
    }

    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center flex-col">
      {/* Webcam */}
      <div
        style={{ height: 300, width: 500 }}
        className="flex flex-col mt-20 justify-center items-center bg-black rounded-lg p-5"
      >
        <Image
          src="/webcam.png"
          width={200}
          height={200}
          alt="webcam"
          className="absolute"
        />

        <Webcam
          mirrored
          style={{
            height: 300,
            width: 500,
            zIndex: 10,
          }}
        />
      </div>

      {/* Button */}
      <Button
        variant="outline"
        className="my-10"
        disabled={loading}
        onClick={StartStopRecording}
      >
        {isRecording ? (
          <span className="text-red-600 flex gap-2 items-center">
            <StopCircle /> Stop Recording
          </span>
        ) : (
          <span className="flex gap-2 items-center">
            <Mic /> Record Answer
          </span>
        )}
      </Button>

      {/* Transcript */}
      {userAnswer && (
        <div className="max-w-xl border p-4 rounded-lg">
          <strong>Your Answer:</strong>
          <p>{userAnswer}</p>
        </div>
      )}
    </div>
  );
}

export default RecordAnswerSection;