export const UNIQUE_VIOLATION = '23505';
export const FOREIGN_KEY_VIOLATION = '23503';

export class RepositoryError extends Error {
  public readonly code: string | undefined;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'RepositoryError';
    this.code = code;
  }
}

export const throwIfError = (error: { message: string; code?: string } | null): void => {
  if (error) throw new RepositoryError(error.message, error.code);
};
