import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db
      .select()
      .from(MockInterview)
      .orderBy(desc(MockInterview.createdAt));

    return Response.json(result);
  } catch (error) {
    return Response.json({
      success: false,
      error: error.message,
    });
  }
}
