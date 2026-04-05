import { useEffect } from "react";
import "react-native-gesture-handler";
import AppNavigator from "./src/navigation/AppNavigator";
import { syncTasks } from "./src/core/sync/syncService";
import { useTaskStore } from "@/core/store/taskStore";

export default function App() {
  useEffect(() => {
    void syncTasks();
    const id = setInterval(() => {
      void syncTasks();
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const cleanupTasks = useTaskStore.getState().cleanupTasks;
    const interval = setInterval(() => {
      void cleanupTasks();
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  return <AppNavigator />;
}
