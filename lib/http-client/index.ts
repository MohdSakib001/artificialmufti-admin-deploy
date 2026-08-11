import axios, { AxiosResponse, AxiosError, AxiosRequestConfig } from "axios";
import { ApiResponse, BackendEnvelope } from "./types";
import { getStoredToken } from "@/utils/supabase/token";

declare module "axios" {
  export interface AxiosRequestConfig {
    isPublic?: boolean;
  }
}

/**
 * HttpClient class provides consistent HTTP request methods with unified error and response handling.
 */
class HttpClient {
  private axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_BASE_URL!,
    timeout: 15000,
  });

  constructor() {
    this.axiosInstance.interceptors.request.use(
      async (config) => {

        if (config.isPublic) {
          config.headers["Authorization"] = `Bearer ${process.env.ENDPOINT_AUTHORIZATION_KEY}`;
        } else {
          const token = await getStoredToken();
          if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
          }
        }

        config.headers["Content-Type"] = "application/json";
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  private async handleResponse<T>(
    request: Promise<AxiosResponse<BackendEnvelope<T>>>
  ): Promise<ApiResponse<T>> {
    try {
      const response = await request;
      const envelope = response.data;

      // A 2xx is not automatically a success. The backend's admin controllers
      // catch their own errors and answer with `{ success: false, error }` at
      // HTTP 200, so trusting the status alone reported every one of those as a
      // success with null data — which is why a panel's "the API says why it
      // refused, show that" branch never fired and the user got a generic
      // failure instead (e.g. the conflict message when deleting a category that
      // still has assets).
      if (envelope && envelope.success === false) {
        return {
          success: false,
          data: null,
          error: this.formatEnvelopeError(envelope.error),
        };
      }

      return {
        success: true,
        data: envelope?.data ?? null,
        error: null,
      };
    } catch (error: any) {
      const formatted = this.formatError(error);

      return {
        success: false,
        data: null,
        error: formatted,
      };
    }
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.handleResponse(this.axiosInstance.get(url, config));
  }

  // async getMany<T>(urls: string[]): Promise<ApiResponse<T>[]> {
  //   const promises = urls.map((url) => this.get<T>(url));
  //   const results = await Promise.allSettled(promises);

  //   return results.map((result) =>
  //     result.status === "fulfilled"
  //       ? result.value
  //       : createErrorResponse(result.reason, 500)
  //   );
  // }

  async post<T, R>(url: string, data: T): Promise<ApiResponse<R>> {
    return this.handleResponse(this.axiosInstance.post(url, data));
  }

  async patch<T, R>(url: string, data: T): Promise<ApiResponse<R>> {
    return this.handleResponse(this.axiosInstance.patch(url, data));
  }

  async put<T, R>(url: string, data: T): Promise<ApiResponse<R>> {
    return this.handleResponse(this.axiosInstance.put(url, data));
  }

  async delete<R>(url: string, data?: unknown): Promise<ApiResponse<R>> {
    return this.handleResponse(this.axiosInstance.delete(url, { data }));
  }

  /**
   * The envelope's `error` is typed `any` and is a string in practice, but some
   * routes pass an Error or an object through — normalise rather than render
   * "[object Object]" into an Alert.
   */
  private formatEnvelopeError(error: unknown): string {
    if (typeof error === "string" && error.trim()) return error;
    if (error && typeof error === "object" && "message" in error) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message;
    }
    return "Unknown server error";
  }

  /**
   * Formats Axios error messages for logging/debugging.
   */
  private formatError(error: AxiosError): string {
    if (error.response) {
      const data = error.response.data as any;
      const message =
        data?.message || error.response.statusText || "Unknown server error";
      return `${error.response.status}: ${message}`;
    } else if (error.request) {
      return "Network error: No response received from server";
    } else {
      return `Request setup error: ${error.message}`;
    }
  }
}

const Http = new HttpClient();
export default Http;
