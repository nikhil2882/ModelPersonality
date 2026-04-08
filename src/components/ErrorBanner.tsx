"use client";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

function classifyError(message: string): { title: string; body: string } {
  const lower = message.toLowerCase();

  if (lower.includes("429") || lower.includes("rate limit") || lower.includes("too many requests")) {
    return {
      title: "Rate limit reached",
      body: "Too many requests. Please wait a moment and try again.",
    };
  }

  if (
    lower.includes("network") ||
    lower.includes("fetch") ||
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("connrefused") ||
    lower.includes("econnreset")
  ) {
    return {
      title: "Network error",
      body: "Could not reach the server. Check your connection and try again.",
    };
  }

  if (lower.includes("401") || lower.includes("unauthorized") || lower.includes("invalid api key")) {
    return {
      title: "Configuration error",
      body: "The API key is missing or invalid. Contact the site owner.",
    };
  }

  if (lower.includes("500") || lower.includes("internal server error")) {
    return {
      title: "Server error",
      body: "Something went wrong on our end. Please try again shortly.",
    };
  }

  return {
    title: "Something went wrong",
    body: message,
  };
}

export function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  const { title, body } = classifyError(message);

  return (
    <div className="mx-4 mb-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
      <div className="flex items-start gap-3">
        <span className="text-red-500 text-sm mt-0.5">!</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-red-800">{title}</p>
          <p className="text-xs text-red-600 mt-0.5">{body}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-xs font-medium text-red-700 hover:text-red-900 underline underline-offset-2"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-red-400 hover:text-red-600 text-sm leading-none"
            >
              &times;
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
