import { Request, Response } from 'express';
import { loginWithGoogle } from '../services/authService';
import { registerUser, UserAlreadyExistsError } from '../services/userService';
import { HttpError } from '../utils/httpError';
import { isEmail, isStorableText } from '../utils/validation';

// bcrypt ignores everything after 72 bytes
const MAX_PASSWORD_BYTES = 72;

export const signupUser = async (req: Request, res: Response) => {
  const { name, email, password } = req.body ?? {};

  if (
    !name ||
    !email ||
    !password ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw new HttpError(400, 'Name, email, and password are required');
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters long');
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) throw new HttpError(400, 'Password is too long');
  if (!trimmedName || !trimmedEmail) throw new HttpError(400, 'Name and email cannot be empty');
  if (!isStorableText(trimmedName)) throw new HttpError(400, 'Name is not valid');
  if (!isStorableText(trimmedEmail) || !isEmail(trimmedEmail)) throw new HttpError(400, 'Email is not valid');

  try {
    const user = await registerUser({ name: trimmedName, email: trimmedEmail, password });
    return res.status(201).json({
      success: true,
      message: 'User successfully created!',
      user
    });
  } catch (err: unknown) {
    if (err instanceof UserAlreadyExistsError) throw new HttpError(409, err.message);
    throw err;
  }
};

export const googleLogin = async (req: Request, res: Response) => {
  const idToken = req.body?.idToken;
  if (typeof idToken !== 'string' || !idToken) throw new HttpError(400, 'Google token is required');
  res.json({ success: true, ...(await loginWithGoogle(idToken)) });
};
