require("dotenv").config({ debug: true });
const { z } = require("zod");

console.log("Loading env.js...");
console.log("DB_HOST from process.env:", process.env.DB_HOST);
console.log("DB_PORT from process.env:", process.env.DB_PORT);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "stage", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  APP_VERSION: z.string().default("dev"),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number(),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.format());
  process.exit(1);
}

console.log("✅ Environment variables validated successfully!");
module.exports = parsed.data;
