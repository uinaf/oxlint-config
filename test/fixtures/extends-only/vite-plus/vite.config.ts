import { defineConfig } from "vite-plus";

import uinaf from "@uinaf/oxlint-config/vite-plus";

export default defineConfig({ lint: { extends: [uinaf] } });
