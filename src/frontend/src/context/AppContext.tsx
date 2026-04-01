import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import type { AppRole, ChecklistItem, Team } from "../types";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Board {
  id: string;
  title: string;
  description: string;
  color: string;
  createdAt: number;
  ownerId: string;
}

export interface BoardList {
  id: string;
  boardId: string;
  title: string;
  position: number;
  accentColor?: string; // hex color for left border accent
  statusKey?: "planned" | "inProgress" | "completed";
}

export interface Comment {
  id: string;
  content: string;
  createdAt: number;
  authorName: string;
}

export interface Task {
  id: string;
  listId: string;
  boardId: string;
  title: string;
  description: string;
  labels: string[];
  dueDate: string | null;
  position: number;
  comments: Comment[];
  checklist: ChecklistItem[];
  assignedTo: string | null; // principal
  assignedToName: string | null;
  status: "planned" | "inProgress" | "completed";
  createdAt: number;
}

export interface ActivityEntry {
  id: string;
  boardId: string;
  action: string;
  timestamp: number;
}

interface AppData {
  boards: Board[];
  lists: BoardList[];
  tasks: Task[];
  activity: ActivityEntry[];
  teams: Team[];
  knownUsers: { principal: string; name: string; role: AppRole }[];
}

// ─── Actions ─────────────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD"; payload: AppData }
  | { type: "CREATE_BOARD"; board: Board; lists: BoardList[] }
  | { type: "UPDATE_BOARD"; board: Board }
  | { type: "DELETE_BOARD"; boardId: string }
  | { type: "CREATE_LIST"; list: BoardList }
  | { type: "UPDATE_LIST"; list: BoardList }
  | { type: "DELETE_LIST"; listId: string }
  | { type: "CREATE_TASK"; task: Task }
  | { type: "UPDATE_TASK"; task: Task }
  | { type: "DELETE_TASK"; taskId: string }
  | {
      type: "MOVE_TASK";
      taskId: string;
      targetListId: string;
      position: number;
      status: Task["status"];
    }
  | { type: "ADD_COMMENT"; taskId: string; comment: Comment }
  | { type: "LOG_ACTIVITY"; entry: ActivityEntry }
  | { type: "UPSERT_TEAM"; team: Team }
  | { type: "DELETE_TEAM"; teamId: string }
  | {
      type: "REGISTER_USER";
      user: { principal: string; name: string; role: AppRole };
    };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "LOAD":
      return action.payload;

    case "CREATE_BOARD":
      return {
        ...state,
        boards: [...state.boards, action.board],
        lists: [...state.lists, ...action.lists],
      };

    case "UPDATE_BOARD":
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.board.id ? action.board : b,
        ),
      };

    case "DELETE_BOARD":
      return {
        ...state,
        boards: state.boards.filter((b) => b.id !== action.boardId),
        lists: state.lists.filter((l) => l.boardId !== action.boardId),
        tasks: state.tasks.filter((t) => t.boardId !== action.boardId),
        activity: state.activity.filter((a) => a.boardId !== action.boardId),
      };

    case "CREATE_LIST":
      return { ...state, lists: [...state.lists, action.list] };

    case "UPDATE_LIST":
      return {
        ...state,
        lists: state.lists.map((l) =>
          l.id === action.list.id ? action.list : l,
        ),
      };

    case "DELETE_LIST":
      return {
        ...state,
        lists: state.lists.filter((l) => l.id !== action.listId),
        tasks: state.tasks.filter((t) => t.listId !== action.listId),
      };

    case "CREATE_TASK":
      return { ...state, tasks: [...state.tasks, action.task] };

    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.task.id ? action.task : t,
        ),
      };

    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.taskId),
      };

    case "MOVE_TASK": {
      const tasks = state.tasks.map((t) =>
        t.id === action.taskId
          ? {
              ...t,
              listId: action.targetListId,
              position: action.position,
              status: action.status,
            }
          : t,
      );
      return { ...state, tasks };
    }

    case "ADD_COMMENT":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.taskId
            ? { ...t, comments: [...t.comments, action.comment] }
            : t,
        ),
      };

    case "LOG_ACTIVITY":
      return {
        ...state,
        activity: [action.entry, ...state.activity].slice(0, 200),
      };

    case "UPSERT_TEAM":
      return {
        ...state,
        teams: state.teams.some((t) => t.id === action.team.id)
          ? state.teams.map((t) => (t.id === action.team.id ? action.team : t))
          : [...state.teams, action.team],
      };

    case "DELETE_TEAM":
      return {
        ...state,
        teams: state.teams.filter((t) => t.id !== action.teamId),
      };

    case "REGISTER_USER": {
      const existing = state.knownUsers.find(
        (u) => u.principal === action.user.principal,
      );
      if (existing) return state;
      return { ...state, knownUsers: [...state.knownUsers, action.user] };
    }

    default:
      return state;
  }
}

// ─── Sample data ─────────────────────────────────────────────────────────────

const DEFAULT_LISTS = [
  { title: "Planned", accentColor: "#e91e8c", statusKey: "planned" as const },
  {
    title: "In Progress",
    accentColor: "#2196f3",
    statusKey: "inProgress" as const,
  },
  {
    title: "Completed",
    accentColor: "#4caf50",
    statusKey: "completed" as const,
  },
];

export function makeDefaultLists(boardId: string): BoardList[] {
  return DEFAULT_LISTS.map((def, i) => ({
    id: crypto.randomUUID(),
    boardId,
    title: def.title,
    position: i,
    accentColor: def.accentColor,
    statusKey: def.statusKey,
  }));
}

function createSampleData(principal: string): AppData {
  const now = Date.now();
  const b1: Board = {
    id: crypto.randomUUID(),
    title: "Product Roadmap",
    description: "Track features for Q1",
    color: "blue",
    createdAt: now,
    ownerId: principal,
  };
  const b2: Board = {
    id: crypto.randomUUID(),
    title: "Marketing Campaign",
    description: "Q1 2026 campaign planning",
    color: "rose",
    createdAt: now,
    ownerId: principal,
  };

  const b1Lists = makeDefaultLists(b1.id);
  const b2Lists = makeDefaultLists(b2.id);

  const mkTask = (
    listId: string,
    boardId: string,
    title: string,
    labels: string[],
    due: string | null,
    status: Task["status"],
    pos: number,
  ): Task => ({
    id: crypto.randomUUID(),
    listId,
    boardId,
    title,
    description: "",
    labels,
    dueDate: due,
    position: pos,
    comments: [],
    checklist: [],
    assignedTo: null,
    assignedToName: null,
    status,
    createdAt: now,
  });

  const tasks: Task[] = [
    mkTask(
      b1Lists[0].id,
      b1.id,
      "User authentication flow",
      ["blue"],
      "2026-04-15",
      "planned",
      0,
    ),
    mkTask(
      b1Lists[0].id,
      b1.id,
      "Dashboard analytics panels",
      ["green"],
      null,
      "planned",
      1,
    ),
    mkTask(
      b1Lists[1].id,
      b1.id,
      "API integration layer",
      ["blue", "purple"],
      "2026-04-01",
      "inProgress",
      0,
    ),
    mkTask(
      b1Lists[1].id,
      b1.id,
      "Real-time notifications",
      ["red"],
      null,
      "inProgress",
      1,
    ),
    mkTask(
      b1Lists[2].id,
      b1.id,
      "Project setup & CI/CD",
      ["green"],
      null,
      "completed",
      0,
    ),
    mkTask(
      b2Lists[0].id,
      b2.id,
      "Brand refresh concepts",
      ["purple"],
      null,
      "planned",
      0,
    ),
    mkTask(
      b2Lists[0].id,
      b2.id,
      "Social media content calendar",
      ["yellow"],
      "2026-04-10",
      "planned",
      1,
    ),
    mkTask(
      b2Lists[1].id,
      b2.id,
      "Monthly email newsletter",
      ["blue"],
      "2026-04-05",
      "inProgress",
      0,
    ),
    mkTask(
      b2Lists[2].id,
      b2.id,
      "Product landing page copy",
      ["green"],
      null,
      "completed",
      0,
    ),
  ];

  return {
    boards: [b1, b2],
    lists: [...b1Lists, ...b2Lists],
    tasks,
    activity: [],
    teams: [],
    knownUsers: [],
  };
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface AppContextValue {
  data: AppData;
  dispatch: React.Dispatch<Action>;
  userName: string;
  setUserName: (name: string) => void;
  principal: string;
}

const AppContext = createContext<AppContextValue | null>(null);

// Shared storage key — all users read/write the same data so boards and teams are visible to everyone
const STORAGE_KEY = "taskflow_data";

export function AppProvider({
  principal,
  children,
}: {
  principal: string;
  children: ReactNode;
}) {
  const nameKey = `taskflow_name_${principal}`;

  const [userName, setUserNameState] = useState<string>("");

  function loadInitial(): AppData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as AppData;
        // Migrate: add missing fields
        if (!parsed.teams) parsed.teams = [];
        if (!parsed.knownUsers) parsed.knownUsers = [];
        return parsed;
      }
    } catch {
      // ignore
    }
    return createSampleData(principal);
  }

  const [data, dispatch] = useReducer(reducer, undefined, loadInitial);

  useEffect(() => {
    const storedName = localStorage.getItem(nameKey) || "";
    setUserNameState(storedName);
  }, [nameKey]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: STORAGE_KEY is a module-level constant
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const setUserName = useCallback(
    (name: string) => {
      setUserNameState(name);
      localStorage.setItem(nameKey, name);
    },
    [nameKey],
  );

  return (
    <AppContext.Provider
      value={{ data, dispatch, userName, setUserName, principal }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function useAppActions() {
  const { dispatch, userName } = useApp();

  function log(boardId: string, action: string) {
    dispatch({
      type: "LOG_ACTIVITY",
      entry: {
        id: crypto.randomUUID(),
        boardId,
        action,
        timestamp: Date.now(),
      },
    });
  }

  return {
    createBoard(
      title: string,
      description: string,
      color: string,
      ownerId: string,
    ): Board {
      const board: Board = {
        id: crypto.randomUUID(),
        title,
        description,
        color,
        createdAt: Date.now(),
        ownerId,
      };
      const lists = makeDefaultLists(board.id);
      dispatch({ type: "CREATE_BOARD", board, lists });
      log(board.id, `Created board "${title}"`);
      return board;
    },
    updateBoard(board: Board) {
      dispatch({ type: "UPDATE_BOARD", board });
      log(board.id, `Renamed board to "${board.title}"`);
    },
    deleteBoard(boardId: string, title: string) {
      dispatch({ type: "DELETE_BOARD", boardId });
      log(boardId, `Deleted board "${title}"`);
    },
    createList(boardId: string, title: string, position: number): BoardList {
      const list: BoardList = {
        id: crypto.randomUUID(),
        boardId,
        title,
        position,
      };
      dispatch({ type: "CREATE_LIST", list });
      log(boardId, `Created list "${title}"`);
      return list;
    },
    updateList(list: BoardList) {
      dispatch({ type: "UPDATE_LIST", list });
      log(list.boardId, `Renamed list to "${list.title}"`);
    },
    deleteList(list: BoardList) {
      dispatch({ type: "DELETE_LIST", listId: list.id });
      log(list.boardId, `Deleted list "${list.title}"`);
    },
    createTask(
      listId: string,
      boardId: string,
      title: string,
      position: number,
      statusKey?: Task["status"],
    ): Task {
      const task: Task = {
        id: crypto.randomUUID(),
        listId,
        boardId,
        title,
        description: "",
        labels: [],
        dueDate: null,
        position,
        comments: [],
        checklist: [],
        assignedTo: null,
        assignedToName: null,
        status: statusKey ?? "planned",
        createdAt: Date.now(),
      };
      dispatch({ type: "CREATE_TASK", task });
      log(boardId, `${userName || "Someone"} added task "${title}"`);
      return task;
    },
    updateTask(task: Task) {
      dispatch({ type: "UPDATE_TASK", task });
      log(
        task.boardId,
        `${userName || "Someone"} updated task "${task.title}"`,
      );
    },
    deleteTask(task: Task) {
      dispatch({ type: "DELETE_TASK", taskId: task.id });
      log(
        task.boardId,
        `${userName || "Someone"} deleted task "${task.title}"`,
      );
    },
    moveTask(
      task: Task,
      targetListId: string,
      targetList: BoardList,
      position: number,
    ) {
      const status = targetList.statusKey ?? task.status;
      dispatch({
        type: "MOVE_TASK",
        taskId: task.id,
        targetListId,
        position,
        status,
      });
      log(
        task.boardId,
        `${userName || "Someone"} moved "${task.title}" to "${targetList.title}"`,
      );
    },
    addComment(taskId: string, boardId: string, content: string): Comment {
      const comment: Comment = {
        id: crypto.randomUUID(),
        content,
        createdAt: Date.now(),
        authorName: userName || "You",
      };
      dispatch({ type: "ADD_COMMENT", taskId, comment });
      log(boardId, `${userName || "Someone"} commented on a task`);
      return comment;
    },
    upsertTeam(team: Team) {
      dispatch({ type: "UPSERT_TEAM", team });
    },
    deleteTeam(teamId: string) {
      dispatch({ type: "DELETE_TEAM", teamId });
    },
    registerUser(user: { principal: string; name: string; role: AppRole }) {
      dispatch({ type: "REGISTER_USER", user });
    },
  };
}
