module.exports = {
  root: true,
  env: {
    node: true,
    es2022: true,
  },
  extends: ["eslint:recommended"],
  rules: {
    "no-explicit-any": "error",
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
  },
  ignorePatterns: ["node_modules", "dist", ".next", "turbo.json", "package-manager-lock.yaml"],
};
