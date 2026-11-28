import type { OxlintConfig } from "vite-plus/lint";

declare const config: OxlintConfig;

export default config;

export declare const env: NonNullable<OxlintConfig["env"]>;
export declare const ignorePatterns: NonNullable<OxlintConfig["ignorePatterns"]>;
export declare const options: NonNullable<OxlintConfig["options"]>;
