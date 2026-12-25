
import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (
  err: any,
  req,
  res,
  next
) => {
  console.error("Request error:", err.message);

  const statusCode =
    typeof err.status === "number" &&
    err.status >= 400 &&
    err.status < 600
      ? err.status
      : 500;

  let message = "Internal server error";

  if (statusCode === 400) {
    message = "Invalid request body";
  } else if (statusCode === 413) {
    message = "Request body is too large";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};
