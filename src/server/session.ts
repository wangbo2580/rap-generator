import { hmacSha256Hex } from "./http";

export type SessionPayload = { uid: string; exp: number };

function encode(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function decode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

export async function signSession(payload: SessionPayload, secret: string): Promise<string> {
  const body = encode(JSON.stringify(payload));
  return `${body}.${await hmacSha256Hex(secret, body)}`;
}

export async function verifySession(token: string, secret: string): Promise<SessionPayload | null> {
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra || !secret) return null;
  const expected = await hmacSha256Hex(secret, body);
  if (!constantTimeEqual(signature, expected)) return null;
  try {
    const payload = JSON.parse(decode(body)) as SessionPayload;
    if (!payload.uid || !Number.isFinite(payload.exp) || payload.exp <= Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}
