import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

let db;

if (typeof window === "undefined") {
  const sql = neon(process.env.DATABASE_URL);
  db = drizzle(sql);
}

export { db };
