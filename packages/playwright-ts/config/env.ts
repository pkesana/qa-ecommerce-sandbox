import path from "path";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const envSchema = z.object({
  BASE_URL: z.string().url("BASE_URL must be a valid URL"),
  TEST_USER_EMAIL: z.string().email("TEST_USER_EMAIL must be a valid email"),
  TEST_USER_PASSWORD: z
    .string()
    .min(1, "TEST_USER_PASSWORD must not be empty"),
  BASIC_AUTH_USER: z.string().min(1, "BASIC_AUTH_USER must not be empty"),
  BASIC_AUTH_PASS: z.string().min(1, "BASIC_AUTH_PASS must not be empty"),
});

export type EnvConfig = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse({
  BASE_URL: process.env.BASE_URL,
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL,
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD,
  BASIC_AUTH_USER: process.env.BASIC_AUTH_USER,
  BASIC_AUTH_PASS: process.env.BASIC_AUTH_PASS,
});

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${formatted}`);
}

export const env: EnvConfig = parsed.data;
