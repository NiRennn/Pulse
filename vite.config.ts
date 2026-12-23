import { defineConfig } from "vite";
export default defineConfig({
  build: {
    rolldownOptions: {
      onwarn(warning, warn) {
        // Client-only app. Dependency RSC boundaries have no effect here.
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes("use client") &&
          warning.message.includes("node_modules")
        )
          return;
        warn(warning);
      },
    },
  },
});
