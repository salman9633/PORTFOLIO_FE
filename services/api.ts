import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { chatActions, type Message } from "@/features/chat/chatSlice";

export type CalendarFeed = {
  calendar: Record<string, number> | null;
  contributions: number | null;
  profileUrl: string;
  fetchedAt: string;
  username: string;
  avatarUrl?: string;
  name?: string;
  currentYearContributions: number | null;
  stale: boolean;
};

export type CompanyFeed = CalendarFeed & {
  lastContributionDate: string | null;
  memberProjects: number | null;
  mergeRequestsCreated: number | null;
  mergeRequestsMerged: number | null;
  topLanguage?: string | null;
};

export type PersonalFeed = CalendarFeed & {
  lastCommit: string | null;
  activeRepo: string | null;
  topLanguage: string | null;
  publicRepositories: number | null;
  totalContributions: number | null;
  starsEarned: number | null;
};

export type Activity = PersonalFeed & {
  refreshing?: boolean;
  personal?: PersonalFeed | null;
  company?: CompanyFeed | null;
};

const origin = (process.env.NEXT_PUBLIC_API_URL ?? "https://salmanfarisdevportfolio-api.onrender.com").replace(/\/+$/, "");
export const hasApi = Boolean(origin);
const baseUrl = (origin || "") + "/api/";
export const githubCacheSeconds = 15 * 60;

type ApiFailure = { code: string; message: string };
export function apiError(
  error: unknown,
  fallback = "Could not reach chat. Check your connection and try again.",
): ApiFailure {
  const body = error && typeof error === "object" && "data" in error ? error.data : error;
  const value = body as Partial<ApiFailure> | undefined;
  return {
    code: typeof value?.code === "string" ? value.code : "REQUEST_FAILED",
    message: typeof value?.message === "string" ? value.message : fallback,
  };
}

// Consume the SSE body inside the mutation. Only text deltas enter Redux.
async function readReply(body: NonNullable<Response["body"]>, append: (text: string) => void) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let received = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? "\n" : value;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop()!;
      let chunk = "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trimStart();
        if (data === "[DONE]") {
          if (chunk) append(chunk);
          if (chunk || received) return;
          break;
        }
        const event = JSON.parse(data);
        if (event.success === false) throw apiError(event);
        chunk += typeof event === "string" ? event : event.delta ?? event.text ?? event.token ?? "";
      }
      if (chunk) {
        received = true;
        append(chunk);
      }
      if (done) break;
    }
    throw { code: "INTERRUPTED", message: "The reply was interrupted. Please try again." };
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export const portfolioApi = createApi({
  reducerPath: "portfolioApi",
  baseQuery: fetchBaseQuery({ baseUrl, credentials: "include", timeout: 15000 }),
  endpoints: build => ({
    getGithubActivity: build.query<Activity, void>({
      query: () => ({ url: "github/activity", credentials: "omit" }),
      keepUnusedDataFor: githubCacheSeconds,
    }),
    recordVisit: build.mutation<unknown, { path: string; referrer: string }>({
      query: body => ({ url: "visit", method: "POST", body }),
    }),
    getChatHistory: build.query<{ messages: Message[] }, void>({
      query: () => ({ url: "chat/history", cache: "no-store" }),
      keepUnusedDataFor: 0,
    }),
    getChatStatus: build.query<{ online: boolean; status: string }, void>({
      query: () => ({ url: "chat/status", cache: "no-store" }),
      keepUnusedDataFor: 30,
    }),
    startChat: build.mutation<unknown, Record<string, string>>({
      query: info => ({
        url: "chat/start", method: "POST", body: { ...info, isAnonymous: !info.name },
      }),
    }),
    sendMessage: build.mutation<null, string>({
      async queryFn(message, { signal, dispatch }) {
        try {
          const response = await fetch(baseUrl + "chat/message", {
            method: "POST", credentials: "include", signal,
            headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
            body: JSON.stringify({ message }),
          });
          if (!response.ok) {
            return { error: { status: response.status, data: await response.json().catch(() => null) } };
          }
          if (!response.body) throw new Error("The reply was empty. Please try again.");
          await readReply(response.body, text => dispatch(chatActions.appendReply(text)));
          return { data: null };
        } catch (err) {
          const data = apiError(err);
          return { error: { status: "CUSTOM_ERROR", error: data.message, data } };
        }
      },
    }),
  }),
});

export const {
  useGetGithubActivityQuery, useLazyGetGithubActivityQuery, useGetChatStatusQuery, useStartChatMutation, useSendMessageMutation,
} = portfolioApi;

// Static asset, cached by the browser. Audio buffers must stay outside Redux.
export async function loadWebSound(signal: AbortSignal) {
  const response = await fetch("/web-stretch.wav", { signal });
  if (!response.ok) throw new Error("Audio unavailable");
  return response.arrayBuffer();
}

