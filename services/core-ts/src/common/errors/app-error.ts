export type ProblemFieldError = Readonly<{
  field?: string;
  code: string;
  message: string;
}>;

export type ProblemDetails = Readonly<{
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  correlation_id?: string;
  errors?: ReadonlyArray<ProblemFieldError>;
}>;

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly type: string;
  public readonly title: string;
  public readonly detail: string | undefined;
  public readonly errors: ReadonlyArray<ProblemFieldError> | undefined;

  public constructor(params: {
    statusCode: number;
    type: string;
    title: string;
    detail?: string;
    errors?: ReadonlyArray<ProblemFieldError>;
  }) {
    super(params.detail ?? params.title);
    this.name = 'AppError';
    this.statusCode = params.statusCode;
    this.type = params.type;
    this.title = params.title;
    this.detail = params.detail;
    this.errors = params.errors;
  }
}

export function toProblemDetails(params: {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  correlationId?: string;
  errors?: ReadonlyArray<ProblemFieldError>;
}): ProblemDetails {
  return {
    type: params.type,
    title: params.title,
    status: params.status,
    ...(params.detail !== undefined ? { detail: params.detail } : {}),
    ...(params.instance !== undefined ? { instance: params.instance } : {}),
    ...(params.correlationId !== undefined ? { correlation_id: params.correlationId } : {}),
    ...(params.errors !== undefined ? { errors: params.errors } : {}),
  };
}
