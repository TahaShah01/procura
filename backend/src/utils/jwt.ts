import jwt from "jsonwebtoken";
import { AuthUser } from "../types";

function getSecret(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing env var: ${key}`);
  return val;
}

const getExpiresIn = (key: string, fallback: string): string =>
  process.env[key] ?? fallback;

export function signAccessToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    },
    getSecret("JWT_SECRET"),
    { expiresIn: getExpiresIn("JWT_EXPIRES_IN", "15m") as jwt.SignOptions["expiresIn"] }
  );
}

export function signRefreshToken(userId: string): string {
  return jwt.sign(
    { id: userId },
    getSecret("JWT_REFRESH_SECRET"),
    { expiresIn: getExpiresIn("JWT_REFRESH_EXPIRES_IN", "7d") as jwt.SignOptions["expiresIn"] }
  );
}

export function verifyAccessToken(token: string): AuthUser & { iat?: number; exp?: number } {
  const decoded = jwt.verify(token, getSecret("JWT_SECRET")) as AuthUser & {
    iat?: number;
    exp?: number;
  };
  return decoded;
}

export function verifyRefreshToken(token: string): { id: string } {
  const decoded = jwt.verify(token, getSecret("JWT_REFRESH_SECRET")) as { id: string };
  return decoded;
}

export function decodeToken(token: string) {
  return jwt.decode(token);
}
