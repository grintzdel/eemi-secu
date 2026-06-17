import jwt from "jsonwebtoken";

export type AuthUser = {
  id: number;
  email: string;
  role: string;
  isAdmin: boolean;
};

const secret = process.env.JWT_SECRET;
if (!secret) {
  throw new Error("JWT_SECRET is required");
}

export function signToken(user: AuthUser) {
  return jwt.sign(user, secret as string, { expiresIn: "1h" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, secret as string) as AuthUser;
}
