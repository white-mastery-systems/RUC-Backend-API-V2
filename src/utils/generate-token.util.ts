import { generateRandomString } from './index';

export async function generateToken(): Promise<string> {
  const prefix = await generateRandomString(4);
  const suffix = await generateRandomString(4);
  const timestamp = Date.now().toString();

  return `${prefix}${timestamp}${suffix}`;
}
