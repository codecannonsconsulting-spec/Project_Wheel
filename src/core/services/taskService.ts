import { API_URL } from "../../config/env";

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export const unwrap = <T>(json: ApiResponse<T> | T): T => {
  if (json && typeof json === "object" && "success" in json) {
    const wrapped = json as ApiResponse<T>;
    if (!wrapped.success) {
      throw new Error(wrapped.error || "Request failed");
    }
    return wrapped.data as T;
  }
  return json as T;
};

const unwrapResponse = async <T>(res: Response): Promise<T> => {
  const json = (await res.json()) as ApiResponse<T> | T;
  return unwrap<T>(json);
};

export const getDashboard = async () => {
  console.log("Calling API:", API_URL);
  const res = await fetch(`${API_URL}/dashboard`);
  if (!res.ok) {
    throw new Error("Failed to fetch dashboard");
  }
  return unwrap(await res.json());
};

export const createTask = async (task: {
  title: string;
  pillar_id: string;
  details?: string;
  deadline?: string | null;
}) => {
  const res = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(task)
  });

  if (!res.ok) {
    throw new Error("Failed to create task");
  }

  return unwrapResponse(res);
};

export const getTasksByPillar = async (pillarId: string) => {
  const res = await fetch(`${API_URL}/tasks/${pillarId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch tasks");
  }

  return unwrapResponse(res);
};

export const getGoals = async () => {
  const res = await fetch(`${API_URL}/goals`);

  if (!res.ok) {
    throw new Error("Failed to fetch goals");
  }

  return unwrapResponse(res);
};

export const getTaskById = async (id: string) => {
  const res = await fetch(`${API_URL}/tasks/item/${id}`);

  if (!res.ok) {
    throw new Error("Failed to fetch task");
  }

  return unwrapResponse(res);
};

export const updateTask = async (id: string, updates: Record<string, unknown>) => {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(updates)
  });

  if (!res.ok) {
    throw new Error("Failed to update task");
  }

  return unwrapResponse(res);
};

export const toggleTask = async (id: string) => {
  const res = await fetch(`${API_URL}/tasks/${id}/toggle`, {
    method: "PATCH"
  });

  if (!res.ok) {
    throw new Error("Failed to toggle task");
  }

  return unwrapResponse(res);
};

export const deleteTask = async (id: string) => {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE"
  });

  if (!res.ok) {
    throw new Error("Failed to delete task");
  }

  return unwrapResponse(res);
};
