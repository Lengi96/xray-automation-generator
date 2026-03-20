import { SignJWT, jwtVerify } from "jose";

const encoder = new TextEncoder();
export const AUTH_COOKIE_NAME = "xray-generator-session";

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is required when authentication is enabled.");
  }

  return encoder.encode(secret);
}

export async function createSessionToken() {
  return new SignJWT({ scope: "internal-tool" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecret());
}

export async function verifySessionToken(token: string) {
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}
