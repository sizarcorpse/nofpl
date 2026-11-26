export type ApiError = {
  isMaintenanceMode: boolean;
  message: string;
  statusCode?: number;
};

function isMaintenanceError(status: number): boolean {
  return status === 503 || status === 502 || status === 504;
}

export function createApiError(
  error: unknown,
  context: string,
  statusCode?: number
): ApiError {
  if (statusCode !== undefined && isMaintenanceError(statusCode)) {
    return {
      isMaintenanceMode: true,
      message:
        "FPL is currently updating. This usually takes 1-1.30 hours before each gameweek. Please check back shortly.",
      statusCode,
    };
  }

  return {
    isMaintenanceMode: false,
    message: `${context}: ${
      error instanceof Error ? error.message : String(error)
    }`,
    statusCode,
  };
}

export function isApiError(error: unknown): error is ApiError {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const candidate = error as Partial<ApiError>;
  return (
    typeof candidate.isMaintenanceMode === "boolean" &&
    typeof candidate.message === "string"
  );
}
