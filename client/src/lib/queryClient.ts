import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    if (res.status === 401) {
      return;
    }
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

// Helper function to sanitize data for logging
function sanitizeDataForLogs(data: any): any {
  if (!data) return data;

  // Deep clone the object to avoid modifying the original
  const sanitized = JSON.parse(JSON.stringify(data));

  // List of sensitive fields to completely remove
  const sensitiveFields = [
    'password', 'token', 'secret', 'key', 'authorization',
    'email', 'stripeCustomerId', 'stripeSubscriptionId'
  ];

  // User-specific fields to minimize
  const userFields = {
    id: true,
    username: true
  };

  // Recursively sanitize objects
  function sanitizeObject(obj: any) {
    if (typeof obj !== 'object' || obj === null) return obj;

    Object.keys(obj).forEach(key => {
      // Remove sensitive fields
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        delete obj[key];
      } 
      // Keep minimal user info if it's a user object
      else if (key === 'user' || obj.username) {
        obj = Object.keys(obj)
          .filter(k => userFields[k as keyof typeof userFields])
          .reduce((acc, k) => ({ ...acc, [k]: obj[k] }), {});
      }
      // Recursively sanitize nested objects
      else if (typeof obj[key] === 'object') {
        obj[key] = sanitizeObject(obj[key]);
      }
    });

    return obj;
  }

  return sanitizeObject(sanitized);
}

export async function apiRequest(
  url: string,
  options: {
    method: string;
    body?: unknown;
    headers?: Record<string, string>;
  }
): Promise<Response> {
  const { method, body, headers = {} } = options;
  
  // Don't set Content-Type for FormData - browser handles this automatically
  const finalHeaders = body instanceof FormData 
    ? headers 
    : { "Content-Type": "application/json", ...headers };

  const finalBody = body instanceof FormData 
    ? body 
    : body ? JSON.stringify(body) : undefined;

  const res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: finalBody,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",  // Ensure cookies are sent with request
    });

    // Return null for 401 errors when configured to do so
    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      console.log(`[Auth] Skipping unauthorized request to ${queryKey[0]}`);
      return null;
    }

    await throwIfResNotOk(res);

    try {
      const data = await res.json();
      // Log sanitized data without sensitive information
      console.log(`[Debug] Response from ${queryKey[0]}:`, sanitizeDataForLogs(data));
      return data;
    } catch (error) {
      console.error(`Failed to parse JSON response from ${queryKey[0]}:`, error);
      throw new Error('Invalid response format from server');
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }), // Default to returning null on 401s
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 0,
      retry: (failureCount, error) => {
        // Don't retry 401 errors
        if (error instanceof Error && error.message.startsWith('401:')) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false,
    },
  },
});