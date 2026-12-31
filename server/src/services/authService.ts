import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import {
  createUser,
  findUserByEmail,
  findUserByGoogleId,
  linkGoogleAccount
} from '../repositories/userRepository';
import { RepositoryError, UNIQUE_VIOLATION } from '../repositories/repositoryError';
import { SafeUser, User } from '../types/database.types';
import { HttpError } from '../utils/httpError';
import { toSafeUser } from './userService';

const TOKEN_LIFETIME = '90d';
const google = new OAuth2Client();

const jwtSecret = (): string => {
  if (env.jwtSecret.length < 32) {
    console.error('JWT_SECRET is missing or shorter than 32 characters: see server/.env.example');
    throw new HttpError(503, 'Login is not set up on the server yet');
  }
  return env.jwtSecret;
};

export const createToken = (userId: string): string =>
  jwt.sign({}, jwtSecret(), { subject: userId, expiresIn: TOKEN_LIFETIME, algorithm: 'HS256' });

export const readToken = (token: string): string => {
  const secret = jwtSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof payload === 'object' && payload.sub) return payload.sub;
  } catch {
    // Falls through: expired, forged and malformed tokens all get the same answer.
  }
  throw new HttpError(401, 'Please log in again');
};

interface GoogleAccount {
  googleId: string;
  email: string;
  name: string;
}

const verifyGoogleToken = async (idToken: string): Promise<GoogleAccount> => {
  if (!env.googleClientId) {
    console.error('GOOGLE_CLIENT_ID is missing: see server/.env.example');
    throw new HttpError(503, 'Login is not set up on the server yet');
  }
  let payload;
  try {
    const ticket = await google.verifyIdToken({ idToken, audience: env.googleClientId });
    payload = ticket.getPayload();
  } catch (err) {
    console.warn('Google token rejected:', err instanceof Error ? err.message.slice(0, 120) : err);
  }
  if (!payload?.sub || !payload.email || !payload.email_verified) {
    throw new HttpError(401, 'Google login failed. Please try again');
  }
  const email = payload.email.toLowerCase();
  return { googleId: payload.sub, email, name: payload.name?.trim() || email.split('@')[0]! };
};

const findAndLink = async ({ googleId, email, name }: GoogleAccount): Promise<User | null> => {
  const known = await findUserByGoogleId(googleId);
  if (known) return known;

  const sameEmail = await findUserByEmail(email);
  if (!sameEmail) return null;
  if (sameEmail.google_id) {
    throw new HttpError(409, 'This email is already linked to another Google account');
  }
  await linkGoogleAccount(sameEmail.id, googleId, name);
  return { ...sameEmail, name };
};

const findOrCreateUser = async (account: GoogleAccount): Promise<User> => {
  const existing = await findAndLink(account);
  if (existing) return existing;
  try {
    return await createUser({
      id: crypto.randomUUID(),
      name: account.name,
      email: account.email,
      password: null,
      google_id: account.googleId,
      created_at: new Date().toISOString()
    });
  } catch (err) {
    // Two taps on the login button can race; the second finds the account the first created.
    if (err instanceof RepositoryError && err.code === UNIQUE_VIOLATION) {
      const created = await findAndLink(account);
      if (created) return created;
    }
    throw err;
  }
};

export const loginWithGoogle = async (idToken: string): Promise<{ token: string; user: SafeUser }> => {
  const user = await findOrCreateUser(await verifyGoogleToken(idToken));
  return { token: createToken(user.id), user: toSafeUser(user) };
};
