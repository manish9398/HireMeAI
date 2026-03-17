import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();

    console.log("Incoming interviewId:", body.interviewId);

    const result = await db
      .select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, body.interviewId));

    console.log("DB result:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET FEEDBACK ERROR:", error);
    return NextResponse.json([]);
  }
}
