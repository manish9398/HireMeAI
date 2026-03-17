import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { jobRole, jobDescription, experience } = await req.json();

    const genAI = new GoogleGenerativeAI(
      process.env.NEXT_PUBLIC_GEMINI_API_KEY
    );

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
Generate 5 interview questions and answers for the following:

Job Role: ${jobRole}
Experience: ${experience}
Job Description: ${jobDescription}

Return response in JSON format like:
[
 { "question": "...", "answer": "..." }
]
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ result: text });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to generate questions" });
  }
}
