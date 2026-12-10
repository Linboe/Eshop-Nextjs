import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  for (const [key, value] of Object.entries(env)) {
    process.env[key] = value;
  }

  return {
    test: {
      environment: "node",
      testTimeout: 15_000,
      // One test file at a time: the logout test ends every session of the test customer
      fileParallelism: false,
    },
  };
});
