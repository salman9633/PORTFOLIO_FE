import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  apiError, hasApi, portfolioApi, useGetChatStatusQuery, useSendMessageMutation, useStartChatMutation,
} from "@/services/api";
import { chatActions } from "./chatSlice";
import { answer } from "./localAnswer";

const storageKey = "salman-chat-v1";

export function useChat() {
  const dispatch = useAppDispatch();
  const chat = useAppSelector(state => state.chat);
  const { ready, open, started, name, messages } = chat;
  const initializing = useRef(false);
  const [startChat, start] = useStartChatMutation();
  const [sendMessage, sendState] = useSendMessageMutation();
  const status = useGetChatStatusQuery(undefined, {
    skip: !hasApi || !ready || !open,
    refetchOnMountOrArgChange: 30,
    refetchOnReconnect: true,
  });
  const busy = !ready || start.isLoading || sendState.isLoading;

  useEffect(() => {
    if (initializing.current || ready) return;
    initializing.current = true;
    async function initialize() {
      if (!hasApi) {
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
          if (saved?.expires > Date.now() && Array.isArray(saved.messages)) {
            dispatch(chatActions.restore({ name: saved.name || "", messages: saved.messages }));
          } else localStorage.removeItem(storageKey);
        } catch { /* Storage may be disabled. In-memory chat still works. */ }
        return;
      }

      // Let the visit response set the signed cookie before any chat request.
      const { recordVisit, getChatHistory } = portfolioApi.endpoints;
      await dispatch(recordVisit.initiate({
        path: window.location.pathname.slice(0, 512),
        referrer: document.referrer ? new URL(document.referrer).origin : "",
      }, { track: false }));
      const result = await dispatch(getChatHistory.initiate(undefined, { subscribe: false }));
      if (result.data?.messages.length) {
        dispatch(chatActions.restore({ name: "", messages: result.data.messages }));
      } else if (result.error) {
        dispatch(chatActions.setError(apiError(result.error).message));
      }
    }
    void initialize().finally(() => dispatch(chatActions.initialized()));
  }, [dispatch, ready]);

  useEffect(() => {
    if (hasApi || !ready) return;
    try {
      if (!started) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify({
        messages: messages.slice(-40), name, expires: Date.now() + 90 * 86400000,
      }));
    } catch { /* Storage is optional. */ }
  }, [ready, started, messages, name]);

  async function begin(info: Record<string, string>) {
    if (busy) return;
    dispatch(chatActions.setError(""));
    if (hasApi) {
      const result = await startChat(info);
      if (result.error) {
        dispatch(chatActions.setError(apiError(result.error).message));
        return;
      }
    }
    dispatch(chatActions.restore({ name: info.name || "", messages: [] }));
  }

  async function send(input: string) {
    const message = input.trim();
    if (!message || busy) return;
    dispatch(chatActions.ask(message));
    if (!hasApi) {
      dispatch(chatActions.appendReply(answer(message)));
      return;
    }
    const result = await sendMessage(message);
    if (result.error) {
      const failure = apiError(result.error);
      const expired = ["SESSION_EXPIRED", "VISITOR_REQUIRED"].includes(failure.code);
      dispatch(expired ? chatActions.clear() : chatActions.rollback(messages.length));
      dispatch(chatActions.setError(failure.message));
    }
  }

  return {
    ...chat, busy, begin, send,
    offline: status.isError || status.data?.online === false || status.data?.status === "offline",
    error: status.error ? apiError(status.error).message : chat.error,
    status: status.refetch,
    setOpen: (value: boolean) => dispatch(chatActions.setOpen(value)),
    clear: () => dispatch(chatActions.clear()),
  };
}
