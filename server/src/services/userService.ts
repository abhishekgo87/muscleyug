import crypto from 'crypto';
import { createUser } from '../repositories/userRepository';
import { RepositoryError, UNIQUE_VIOLATION } from '../repositories/repositoryError';
import { SafeUser, User } from '../types/database.types';
import { hashPassword } from '../utils/password';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
}

export class UserAlreadyExistsError extends Error {
  constructor(message = 'An account with this email already exists') {
    super(message);
    this.name = 'UserAlreadyExistsError';
  }
}

export const toSafeUser = (user: User): SafeUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  created_at: user.created_at
});

export const registerUser = async (userData: CreateUserData): Promise<SafeUser> => {
  const hashedPassword = await hashPassword(userData.password);

  try {
    const userRecord = await createUser({
      id: crypto.randomUUID(),
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      created_at: new Date().toISOString()
    });
    return toSafeUser(userRecord);
  } catch (err: unknown) {
    if (err instanceof RepositoryError && err.code === UNIQUE_VIOLATION) {
      throw new UserAlreadyExistsError();
    }
    throw err;
  }
};
