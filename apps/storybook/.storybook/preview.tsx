import type { Decorator, Preview } from "@storybook/react-vite";

import "./preview.css";

// Toggle the `.dark` class that theme.css keys dark tokens on.
const withTheme: Decorator = (Story, context) => {
  const dark = context.globals.theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
  return (
    <div className="bg-background p-6 text-foreground">
      <Story />
    </div>
  );
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    // Fixture picked by the break-ui stress stories (stories/stress/). No
    // toolbar: those stories render their own bottom-center switch.
    dataset: { description: "Stress-test fixture" },
  },
  initialGlobals: { theme: "light", dataset: "demo" },
  decorators: [withTheme],
  parameters: {
    layout: "centered",
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    // Show a11y violations in the panel without failing anything.
    a11y: { test: "todo" },
  },
  tags: ["autodocs"],
};

export default preview;
