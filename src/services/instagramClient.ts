import axios, { AxiosInstance } from "axios";

const INSTAGRAM_API_URL = "https://www.instagram.com/api/v1";

const INSTAGRAM_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  "X-IG-App-ID": "936619743392459",
  "X-ASBD-ID": "129272",
};

export function createInstagramClient(
  extraHeaders?: Record<string, string>
): AxiosInstance {
  return axios.create({
    baseURL: INSTAGRAM_API_URL,
    headers: {
      ...INSTAGRAM_HEADERS,
      ...extraHeaders,
    },
  });
}

export { INSTAGRAM_API_URL };
