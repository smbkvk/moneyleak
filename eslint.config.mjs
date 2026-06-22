import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  { settings: { react: { version: "19.1" } } },
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      ".node_modules-*/**",
      ".npm-cache/**",
    ],
  },
];

export default eslintConfig;
