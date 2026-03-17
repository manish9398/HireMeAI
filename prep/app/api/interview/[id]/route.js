import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";

export async function GET(req, { params }) {
  const result = await db
    .select()
    .from(MockInterview)
    .where(eq(MockInterview.mockId, params.id));

  return Response.json(result);
}
