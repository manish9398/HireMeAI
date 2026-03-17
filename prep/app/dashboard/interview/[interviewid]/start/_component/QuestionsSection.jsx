"use client";

import { Lightbulb, Volume2 } from "lucide-react";
import React from "react";

function QuestionsSection({ mockInterviewQuestion, activeQuestionIndex }) {
  if (!mockInterviewQuestion || mockInterviewQuestion.length === 0) return null;

  const activeQuestion = mockInterviewQuestion?.[activeQuestionIndex];

  const textToSpeech = (text) => {
    if (typeof window === "undefined") return;

    if (!text) {
      console.warn("No question available to read.");
      return;
    }

    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = "en-US";
        speech.rate = 1;
        speech.pitch = 1;

        speech.onend = () => console.log("Speech finished");
        speech.onerror = (error) => console.error("Speech error:", error);

        window.speechSynthesis.speak(speech);
      } catch (err) {
        console.error("Unexpected speech error:", err);
      }
    } else {
      alert("Your browser does not support text-to-speech.");
    }
  };

  return (
    <div className="p-4 border rounded-lg my-10">
      
      {/* Question Navigation */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {mockInterviewQuestion.map((question, index) => {
          const isActive = activeQuestionIndex === index;

          return (
            <h2
              key={index}
              className={`p-2 rounded-full text-xs md:text-sm text-center cursor-pointer ${
                isActive ? "bg-green-500 text-white" : "bg-secondary"
              }`}
            >
              Question #{index + 1}
            </h2>
          );
        })}
      </div>

      {/* Current Question */}
      <h2 className="my-5 text-lg md:text-md">
        {activeQuestion?.question || "No question available"}
      </h2>

      {/* Text To Speech */}
      <Volume2
        className="cursor-pointer"
        onClick={() => textToSpeech(activeQuestion?.question)}
        title="Listen to the question"
      />

      {/* Info Section */}
      <div className="border rounded-lg p-5 bg-blue-200 text-blue-900 mt-20">
        <h2 className="flex gap-2 items-center">
          <Lightbulb />
          <strong>Note:</strong>
        </h2>

        <p className="mt-3 text-sm text-blue-700">
          {process.env.NEXT_PUBLIC_INFORMATION ||
            "Enable your microphone and webcam before starting the interview."}
        </p>
      </div>
    </div>
  );
}

export default QuestionsSection;