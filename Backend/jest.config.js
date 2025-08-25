/** @type {import('jest').Config} */
const config = {
  clearMocks: true,
  coverageProvider: "v8",
  transform: {
    "^.+\\.m?js$": "babel-jest",
  },
  testEnvironment: 'node',
  moduleFileExtensions: [
    "js",
    "mjs",
    "cjs",
    "jsx",
    "ts",
    "tsx",
    "json",
    "node"
  ],
};

export default config;
