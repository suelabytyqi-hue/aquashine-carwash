import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "aquashine_admin_session";
const SESSION_LENGTH_SECONDS = 60 * 60 * 8;

function getSessionSecret() {
  return process.env.SESSION_SECRET;
}

export function isAdminAuthConfigured() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = getSessionSecret();
  return Boolean(password && password.length >= 12 && secret && secret.length >= 32);
}

export function verifyAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const actualBytes = Buffer.from(password);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

export function createAdminSession() {
  const secret = getSessionSecret();
  if (!secret) throw new Error("SESSION_SECRET is not configured.");

  const payload = `${Date.now() + SESSION_LENGTH_SECONDS * 1000}`;
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function isValidAdminSession(cookieHeader: string | null) {
  if (!isAdminAuthConfigured()) return false;
  const secret = getSessionSecret();
  if (!secret || !cookieHeader) return false;

  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_COOKIE}=`));
  const token = cookie?.slice(ADMIN_COOKIE.length + 1);
  if (!token) return false;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra || !/^\d+$/.test(payload) || Number(payload) <= Date.now()) return false;

  const expected = createHmac("sha256", secret).update(payload).digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
