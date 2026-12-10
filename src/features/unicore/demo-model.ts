export type Role = "faculty" | "coordinator" | "student";
export type Panel = "coverage" | "attendance" | "grades" | "feedback";
export type LeaveStatus = "draft" | "pending" | "approved" | "assigned";
export type Attendance = "present" | "absent" | "late";

export const session = {
  code: "CS 302",
  course: "Operating Systems",
  section: "Section B",
  date: "Monday, 14 December",
  time: "10:00–11:30",
  room: "Engineering Block · B-204",
  lecturer: "Dr. Ayesha Malik",
};

export const roles: Record<Role, { title: string; name: string; initials: string }> = {
  faculty: { title: "Faculty", name: session.lecturer, initials: "AM" },
  coordinator: { title: "Coordinator", name: "Mariam Qureshi", initials: "MQ" },
  student: { title: "Student", name: "Zain Ahmed", initials: "ZA" },
};

export const substitutes = [
  { id: "hamza", name: "Hamza Farooq", initials: "HF", detail: "Systems faculty · Available at 10:00", available: true },
  { id: "sara", name: "Dr. Sara Iqbal", initials: "SI", detail: "Systems faculty · Teaching CS 411 at 10:00", available: false },
  { id: "omar", name: "Omar Siddiqui", initials: "OS", detail: "Systems faculty · Available at 10:00", available: true },
] as const;

export const students = [
  { id: "s01", name: "Zain Ahmed", roll: "23-CS-014" },
  { id: "s02", name: "Noor Fatima", roll: "23-CS-021" },
  { id: "s03", name: "Ibrahim Ali", roll: "23-CS-036" },
];

export type DemoState = {
  leave: LeaveStatus;
  substituteId: string | null;
  attendance: Record<string, Attendance>;
  grades: Record<string, number>;
  feedback: number | null;
};

export const initialState: DemoState = {
  leave: "draft",
  substituteId: null,
  attendance: {},
  grades: {},
  feedback: null,
};

export type DemoAction =
  | { type: "request-leave" }
  | { type: "approve-leave" }
  | { type: "assign"; id: string }
  | { type: "save-attendance"; records: DemoState["attendance"] }
  | { type: "publish-grades"; records: DemoState["grades"] }
  | { type: "submit-feedback"; score: number }
  | { type: "load"; state: DemoState }
  | { type: "reset" };

export function applyAction(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "request-leave":
      return state.leave === "draft" ? { ...state, leave: "pending" } : state;
    case "approve-leave":
      return state.leave === "pending" ? { ...state, leave: "approved" } : state;
    case "assign":
      return state.leave === "approved" && substitutes.some((person) => person.id === action.id && person.available)
        ? { ...state, leave: "assigned", substituteId: action.id }
        : state;
    case "save-attendance":
      return { ...state, attendance: action.records };
    case "publish-grades":
      return { ...state, grades: action.records };
    case "submit-feedback":
      return state.feedback === null && Number.isInteger(action.score) && action.score >= 1 && action.score <= 5
        ? { ...state, feedback: action.score }
        : state;
    case "load":
      return action.state;
    case "reset":
      return initialState;
  }
}
