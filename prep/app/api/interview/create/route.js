import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";

export async function POST(req) {
  try {
    const body = await req.json();

    await db.insert(MockInterview).values(body);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({
      success: false,
      error: error.message,
    });
  }
}
