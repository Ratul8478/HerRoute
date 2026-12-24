export type ActionSuccess<T> = {
  success: true;
  data: T;
};

export type ActionError = {
  success: false;
  error: {
    code:
      | "UNAUTHENTICATED"
      | "UNAUTHORIZED"
      | "VALIDATION_FAILED"
      | "NOT_FOUND"
      | "CONFLICT"
      | "RATE_LIMITED"
      | "SERVICE_UNAVAILABLE"
      | "INTERNAL_ERROR";
    message: string;
    fields?: Record<string, string[]>;
  };
};

export type ActionResult<T> = ActionSuccess<T> | ActionError;
