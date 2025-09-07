import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const usePlanner = create(
  persist(
    (set, get) => ({
      tasks: [],
      addTask: (t) =>
        set((s) => ({
          tasks: [
            ...s.tasks,
            {
              ...t, // includes title, description, priority, date
              id: Date.now(),
              status: "Pending",
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      updateStatus: (id, status) =>
        set((s) => ({
          tasks: s.tasks.map((x) => (x.id === id ? { ...x, status } : x)),
        })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((x) => x.id !== id) })),
      deleteAll: () => set({ tasks: [] }),
    }),
    {
      name: "planner-tasks",
      storage: createJSONStorage(() => localStorage),
      // partialize: (state) => ({ tasks: state.tasks }),
    }
  )
);
