"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { chatSession } from "@/utils/GeminiAIModel";

function QuestionsSection({ question }) {

  const [userAnswer, setUserAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      console.log("User answer:", transcript);

      setUserAnswer(transcript);
    };

    recognition.onend = () => {
      console.log("Speech ended");
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const startRecording = () => {
    if (!recognitionRef.current) return;

    setUserAnswer("");
    recognitionRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = async () => {
    if (!recognitionRef.current) return;

    recognitionRef.current.stop();
    setIsRecording(false);

    if (!userAnswer) return;

    try {
      const feedbackPrompt = `
Question: ${question}
User Answer: ${userAnswer}

Give professional interview feedback and score the answer out of 10.
Return response in JSON:
{
  "rating": "",
  "feedback": ""
}
`;

      const result = await chatSession.sendMessage(feedbackPrompt);

      console.log("AI Feedback:", result.response.text());

    } catch (error) {
      console.error("Gemini feedback error:", error);
    }
  };

  return (
    <div className="flex flex-col gap-5">

      <textarea
        value={userAnswer}
        readOnly
        className="border p-3 rounded-lg"
        placeholder="Your answer will appear here..."
      />

<Button
  onClick={() => {
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setUserAnswer("");
      recognitionRef.current.start();
      setIsRecording(true);
    }
  }}
>
  {isRecording ? "Stop Recording" : "Record Answer"}
</Button>

    </div>
  );
}

export default QuestionsSection;