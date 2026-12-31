import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      LOG_LEVEL: "silent",
      // Tests use their own database, never the development one. that we are developing the application with. 
      // note the real database we will implement and change out once we are done 
      MONGO_URI: "mongodb://127.0.0.1:27018/forecastbetz_test",
    },
  },
});
