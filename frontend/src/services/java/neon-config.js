import { neon } from "@neondatabase/serverless";

export const sql = neon(
  "postgresql://neondb_owner:npg_aloipS0Ysjw6@ep-crimson-surf-b4je729d-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
);