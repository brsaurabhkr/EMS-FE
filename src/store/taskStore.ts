import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Task = {
  id: number;
  code: string;
  title: string;
  description: string;
  assignedTo: string;
  priority: "Low" | "Medium" | "High";
  dueDate: string;
  status: "Pending" | "In Progress" | "Completed";
};

type TaskStore = {
  tasks: Task[];
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: number) => void;
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [{ id: 1, code: "TSK001", title: "Patient Checkup", description: "Daily patient monitoring", assignedTo: "Rahul Sharma", priority: "High", dueDate: "2026-07-20", status: "Pending" }],
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, { ...task, id: Date.now() }] })),
      updateTask: (task) => set((state) => ({ tasks: state.tasks.map((item) => item.id === task.id ? task : item) })),
      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
    }),
    { name: "tasksData" },
  ),
);
