export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const toErrorResponse = (error: unknown) => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      payload: {
        error: error.code,
        message: error.message
      }
    };
  }

  return {
    statusCode: 500,
    payload: {
      error: "INTERNAL_SERVER_ERROR",
      message: "Unexpected server error"
    }
  };
};
