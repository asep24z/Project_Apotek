import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-change-me";

export interface JWTPayload {
  userId: number;
  email: string;
  role: "USER" | "ADMIN";
}

/**
 * Hash a plaintext password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a plaintext password against a bcrypt hash
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Sign a JWT token with userId, email, and role
 */
export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * Extract the authenticated user from a Request's Authorization header.
 * Expects: `Authorization: Bearer <token>`
 */
export function getAuthUser(request: Request): JWTPayload | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7);
  return verifyToken(token);
}

/**
 * Verify that the request comes from an authenticated ADMIN user.
 */
export function verifyAdmin(request: Request): {
  authorized: boolean;
  status?: number;
  error?: string;
  user?: JWTPayload;
} {
  const payload = getAuthUser(request);
  if (!payload) {
    return {
      authorized: false,
      status: 401,
      error: "Unauthorized: Anda harus login terlebih dahulu.",
    };
  }

  if (payload.role !== "ADMIN") {
    return {
      authorized: false,
      status: 403,
      error: "Forbidden: Tindakan ini memerlukan otoritas Administrator.",
    };
  }

  return {
    authorized: true,
    user: payload,
  };
}

