import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Message = { role: "user" | "assistant"; content: string };
type Session = { name: string; messages: Message[] };
const initialState = {
  ready: false,
  open: false,
  started: false,
  name: "",
  messages: [] as Message[],
  error: "",
};

const chat = createSlice({
  name: "chat",
  initialState,
  reducers: {
    initialized(state) {
      state.ready = true;
    },
    setOpen(state, action: PayloadAction<boolean>) {
      state.open = action.payload;
    },
    restore(state, { payload }: PayloadAction<Session>) {
      if (state.started) return;
      state.name = payload.name;
      state.messages = payload.messages;
      state.started = true;
    },
    clear(state) {
      return { ...initialState, open: state.open, ready: state.ready };
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    ask(state, action: PayloadAction<string>) {
      state.error = "";
      state.messages.push({ role: "user", content: action.payload });
    },
    appendReply(state, action: PayloadAction<string>) {
      const last = state.messages[state.messages.length - 1];
      if (last?.role === "assistant") last.content += action.payload;
      else state.messages.push({ role: "assistant", content: action.payload });
    },
    rollback(state, { payload }: PayloadAction<number>) {
      state.messages.splice(payload);
    },
  },
});

export const chatActions = chat.actions;
export default chat.reducer;
