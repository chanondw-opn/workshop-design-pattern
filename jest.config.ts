import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/*.test.ts"],
  transform: {
    "^.+\\.ts$": "ts-jest",
  },
  collectCoverageFrom: [
    "services/**/*.ts",
    "app.ts",
    "!**/*.d.ts",
  ],
  coverageDirectory: "coverage",
  verbose: true,
};

export default config;
