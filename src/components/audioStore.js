import { createContext, useContext } from "react";

export const AudioCtx = createContext(null);

export const useAudio = () => {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio faqat <AudioProvider> ichida ishlatiladi");
  return ctx;
};
