import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AppWorkspaceMode = "school" | "growth" | "ironman" | "finance";

const VALID_MODES: AppWorkspaceMode[] = [
  "school",
  "growth",
  "ironman",
  "finance",
];

function coerceMode(mode: unknown): AppWorkspaceMode {
  return typeof mode === "string" && VALID_MODES.includes(mode as AppWorkspaceMode)
    ? (mode as AppWorkspaceMode)
    : "school";
}

type AppModeState = {
  mode: AppWorkspaceMode;
  setMode: (mode: AppWorkspaceMode) => void;
};

const financePersistStorage = createJSONStorage(() => ({
  getItem: (name) => {
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as {
        state?: { mode?: unknown };
        version?: number;
      };
      if (parsed?.state && typeof parsed.state.mode !== "undefined") {
        parsed.state = {
          ...parsed.state,
          mode: coerceMode(parsed.state.mode),
        };
      }
      return JSON.stringify(parsed);
    } catch {
      return raw;
    }
  },
  setItem: (name, value) => localStorage.setItem(name, value),
  removeItem: (name) => localStorage.removeItem(name),
}));

export const useAppModeStore = create<AppModeState>()(
  persist(
    (set) => ({
      mode: "school",
      setMode: (mode) => set({ mode: coerceMode(mode) }),
    }),
    {
      name: "school-repo-workspace",
      storage: financePersistStorage,
      skipHydration: true,
      partialize: (s) => ({ mode: coerceMode(s.mode) }),
    },
  ),
);
