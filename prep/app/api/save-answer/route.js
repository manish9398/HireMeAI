import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();

    const result = await db.insert(UserAnswer).values({
      mockIdRef: body.mockIdRef,
      question: body.question,
      correctAns: body.correctAns,
      userAns: body.userAns,
      feedback: body.feedback,
      rating: body.rating,
      userEmail: body.userEmail,
      createdAt: body.createdAt,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API ERROR:", error);
    return NextResponse.json({ success: false });
  }
}
