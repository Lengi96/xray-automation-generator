import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().optional(),
  INTEGRATION_MODE: z.enum(["mock", "live"]).default("mock"),
  JIRA_BASE_URL: z.string().optional(),
  JIRA_EMAIL: z.string().optional(),
  JIRA_API_TOKEN: z.string().optional(),
  JIRA_PROJECT_KEY: z.string().optional(),
  XRAY_STEPS_FIELD_ID: z.string().optional(),
  XRAY_PRECONDITIONS_FIELD_ID: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  INTERNAL_ACCESS_PASSWORD: z.string().optional()
});

const parsed = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  INTEGRATION_MODE: process.env.INTEGRATION_MODE ?? "mock",
  JIRA_BASE_URL: process.env.JIRA_BASE_URL,
  JIRA_EMAIL: process.env.JIRA_EMAIL,
  JIRA_API_TOKEN: process.env.JIRA_API_TOKEN,
  JIRA_PROJECT_KEY: process.env.JIRA_PROJECT_KEY,
  XRAY_STEPS_FIELD_ID: process.env.XRAY_STEPS_FIELD_ID,
  XRAY_PRECONDITIONS_FIELD_ID: process.env.XRAY_PRECONDITIONS_FIELD_ID,
  AUTH_SECRET: process.env.AUTH_SECRET,
  INTERNAL_ACCESS_PASSWORD: process.env.INTERNAL_ACCESS_PASSWORD
});

export const env = parsed;
export const authEnabled = Boolean(env.AUTH_SECRET && env.INTERNAL_ACCESS_PASSWORD);
export const databaseEnabled = Boolean(env.DATABASE_URL);
