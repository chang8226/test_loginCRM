import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from project root before anything else reads process.env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

interface EnvConfig {
  readonly baseUrl: string;
  readonly adminEmail: string;
  readonly adminPassword: string;
  readonly env: string;
}

// Throws at startup if a required variable is absent — fail fast, not mid-test
function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

export const envConfig: EnvConfig = {
  baseUrl: process.env['APP_URL'] ?? 'https://crm.anhtester.com',
  adminEmail: required('ADMIN_EMAIL'),
  adminPassword: required('ADMIN_PASSWORD'),
  env: process.env['ENV'] ?? 'staging',
};
