import type { Decorator } from "@storybook/react-vite";
import { useGlobals } from "storybook/preview-api";

/**
 * Dev-only "Demo data / Worst case" switch for break-ui stress stories.
 * The choice lives in the `dataset` Storybook global, so it is kept in the
 * URL (`&globals=dataset:worst`) and survives a reload. Never shipped:
 * this file lives in the private Storybook app, not in packages/ui.
 */
export type Dataset = "demo" | "worst" | "one" | "huge";

const labels: Record<Dataset, string> = {
  demo: "Demo data",
  worst: "Worst case",
  one: "One",
  huge: "1,000 rows",
};

export function readDataset(globals: Record<string, unknown>, allowed: Dataset[]): Dataset {
  const value = globals.dataset as Dataset | undefined;
  return value && allowed.includes(value) ? value : "demo";
}

/** Story decorator: renders the fixed bottom-center segmented control. */
export function withDatasetToggle(allowed: Dataset[]): Decorator {
  return (Story, context) => {
    const [globals, updateGlobals] = useGlobals();
    const active = readDataset(globals, allowed);
    return (
      <>
        <Story {...context} />
        <div
          role="radiogroup"
          aria-label="Fixture"
          style={{
            position: "fixed",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 2,
            padding: 3,
            borderRadius: 999,
            background: "#e5e5e5",
            font: "500 12px/1 system-ui, sans-serif",
            zIndex: 9999,
            boxShadow: "0 1px 3px rgb(0 0 0 / 0.15)",
          }}
        >
          {allowed.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active === value}
              onClick={() => updateGlobals({ dataset: value })}
              style={{
                border: 0,
                borderRadius: 999,
                padding: "6px 12px",
                cursor: "pointer",
                whiteSpace: "nowrap",
                color: "#171717",
                background: active === value ? "#fff" : "transparent",
                boxShadow: active === value ? "0 1px 2px rgb(0 0 0 / 0.12)" : "none",
                font: "inherit",
              }}
            >
              {labels[value]}
            </button>
          ))}
        </div>
      </>
    );
  };
}
