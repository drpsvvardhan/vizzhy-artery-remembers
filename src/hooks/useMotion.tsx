import { createContext, useContext } from "react";

export const MotionCtx = createContext<{ on: boolean; toggle: () => void }>({
  on: true,
  toggle: () => {},
});

export function useMotion() {
  return useContext(MotionCtx);
}
