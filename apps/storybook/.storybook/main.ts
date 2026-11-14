import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

// Point the package name at its source so edits in packages/ui hot-reload
// here without a `pnpm build`. Stories still import only from
// "@yuhpapayuh/lab-ds", so they can use nothing outside the public API.
const libEntry = fileURLToPath(
  new URL("../../../packages/ui/src/index.ts", import.meta.url),
);

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/react-vite",
  typescript: {
    // Generate the props table and controls from the library's source types.
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      // The alias points outside this app, so include the library source.
      include: ["../../packages/ui/src/**/*.tsx"],
      exclude: ["**/*.test.tsx"],
      tsconfigPath: "../../packages/ui/tsconfig.json",
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
    },
  },
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = [
      ...(Array.isArray(viteConfig.resolve.alias)
        ? viteConfig.resolve.alias
        : Object.entries(viteConfig.resolve.alias ?? {}).map(
            ([find, replacement]) => ({ find, replacement }),
          )),
      { find: /^@yuhpapayuh\/lab-ds$/, replacement: libEntry },
    ];
    return viteConfig;
  },
};

export default config;
