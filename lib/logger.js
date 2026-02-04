import * as Sentry from "@sentry/nextjs";

export const logger = {
  error: (message, error, context = {}) => {
    console.error(`[ERROR] ${message}:`, error.message);

    Sentry.captureException(error, {
      extra: {
        customMessage: message,
        ...context,
      },
    });
  },
  info: (message, data = {}) => {
    console.log(`[INFO] ${message}`, data);
  }
};