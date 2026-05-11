import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AppWorkspaceMode = "school" | "growth" | "ironman";

type AppModeState = {
  mode: AppWorkspaceMode;
  setMode: (mode: AppWorkspaceMode) => void;
};

export const useAppModeStore = create<AppModeState>()(
  persist(
    (set) => ({
      mode: "school",
      setMode: (mode) => set({ mode }),
    }),
    {
      name: "school-repo-workspace",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
