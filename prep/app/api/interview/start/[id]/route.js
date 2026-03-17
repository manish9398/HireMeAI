import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";

export async function GET(req, { params }) {
  try {
    const result = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.mockId, params.id));

    return Response.json(result);
  } catch (error) {
    console.error("Database error:", error);
    return Response.json(
      { error: "Failed to fetch interview" },
      { status: 500 }
    );
  }
}
