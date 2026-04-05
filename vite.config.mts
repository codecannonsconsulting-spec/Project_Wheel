import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env.EXPO_PUBLIC_API_URL || "http://localhost:5050";

  return {
    plugins: [react(), tailwindcss()],
    define: {
      "process.env.EXPO_PUBLIC_API_URL": JSON.stringify(apiUrl)
    },
    resolve: {
      alias: {
        "@": path.resolve(process.cwd(), "src"),
        "expo-sqlite": path.resolve(process.cwd(), "src/shims/expo-sqlite.ts")
      }
    }
  };
});
