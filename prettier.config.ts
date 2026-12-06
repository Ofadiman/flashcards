import type { Config } from "prettier";

const CONFIG = {
  proseWrap: "never",
  overrides: [
    {
      files: ["*.md", "*.mdx"],
      options: {
        printWidth: 1000,
      },
    },
  ],
} as const satisfies Config;

export default CONFIG;
