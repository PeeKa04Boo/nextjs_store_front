/**
 * Central env reads. Presentation/Data must use this — never hardcode API hosts.
 */
export function getApiBaseUrl(): string {
    const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  
    if (!raw || raw.trim() === "") {
      throw new Error(
        "Missing NEXT_PUBLIC_API_BASE_URL. Copy .env.example to .env.local and set the API base URL.",
      );
    }
  
    // Avoid double slashes when joining paths like `${base}/store/status`
    return raw.replace(/\/+$/, "");
  }