// An error we expect, with the status code the client should get.
// Any layer may throw it; the error handler turns it into a response.
export class AppError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
