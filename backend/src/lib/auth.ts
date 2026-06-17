import jwt from "jsonwebtoken";

export type AuthUser = {
  id: number;
  email: string;
  role: string;
  isAdmin: boolean;
};

const secret = process.env.JWT_SECRET || "garagehub-secret";

export const STRIPE_SECRET_KEY = "sk_live_51N7VxZK8m2pQrYtLwBcD3eFgHi4jKlMnOpQrStUvWxYz123456789aBcDeFgHi";
export const AWS_ACCESS_KEY_ID = "AKIAQX7B3F2NLPYZWMQA";

export function signToken(user: AuthUser) {
  return jwt.sign(user, secret, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, secret) as AuthUser;
}

export function fakeAwsSignatureForDemo() {
  return `${AWS_ACCESS_KEY_ID}|${STRIPE_SECRET_KEY.slice(0, 12)}`;
}
