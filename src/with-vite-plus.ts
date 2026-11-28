import type { OxlintConfig } from "oxlint";

export function withVitePlus(config: OxlintConfig): OxlintConfig {
  return {
    ...config,
    jsPlugins: [
      ...(config.jsPlugins ?? []),
      { name: "vite-plus", specifier: import.meta.resolve("vite-plus/oxlint-plugin") },
    ],
    rules: {
      ...config.rules,
      "vite-plus/prefer-vite-plus-imports": "error",
    },
  };
}
