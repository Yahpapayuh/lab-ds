import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import {
  Button,
  buttonSizeOptions,
  buttonVariantOptions,
} from "@yuhpapayuh/lab-ds";

import { readDataset, withDatasetToggle, type Dataset } from "./stress/DatasetToggle";
import { demoButtons, oneButtons, worstButtons } from "./stress/fixtures";
import { DialogAndToolbarPage } from "./stress/pages";

const buttonDatasets: Dataset[] = ["demo", "worst", "one"];

const textSizes = buttonSizeOptions.filter((s) => !s.startsWith("icon"));
const iconSizes = buttonSizeOptions.filter((s) => s.startsWith("icon"));

function PlusIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ArrowIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const meta = {
  title: "Components/Button",
  component: Button,
  args: {
    children: "Button",
    variant: "default",
    size: "default",
    asChild: false,
    disabled: false,
    loading: false,
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: "select",
      options: buttonVariantOptions,
      table: { defaultValue: { summary: "default" } },
    },
    size: {
      control: "select",
      options: buttonSizeOptions,
      table: { defaultValue: { summary: "default" } },
    },
    asChild: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    disabled: { control: "boolean" },
    loading: { control: "boolean", table: { defaultValue: { summary: "false" } } },
    children: { control: "text" },
    "aria-invalid": { control: "boolean" },
    "aria-expanded": { control: "boolean" },
    className: { control: "text" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every prop is wired to a control. Start here. */
export const Playground: Story = {};

/** Each `variant` in the default size. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {buttonVariantOptions.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

/** Each text `size`. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {textSizes.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

/** Square `icon-*` sizes. Icon-only buttons need an `aria-label`. */
export const IconSizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {iconSizes.map((size) => (
        <Button key={size} {...args} size={size} aria-label={`Add (${size})`}>
          <PlusIcon />
        </Button>
      ))}
    </div>
  ),
};

/** Mark an icon with `data-icon="inline-start" | "inline-end"` to tighten that side's padding. */
export const WithIcon: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>
        <PlusIcon data-icon="inline-start" />
        New item
      </Button>
      <Button {...args}>
        Continue
        <ArrowIcon data-icon="inline-end" />
      </Button>
    </div>
  ),
};

const stateRows = [
  { label: "rest", props: {} },
  { label: "disabled", props: { disabled: true } },
  { label: "aria-invalid", props: { "aria-invalid": true } },
  { label: "aria-expanded", props: { "aria-expanded": true } },
] as const;

/**
 * Every variant in every non-interactive state. Hover, focus and active
 * need the pointer or keyboard: tab into the grid to see focus rings.
 */
export const StateMatrix: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <table className="border-separate border-spacing-3 text-sm">
      <thead>
        <tr>
          <th />
          {buttonVariantOptions.map((variant) => (
            <th key={variant} className="text-left font-medium text-muted-foreground">
              {variant}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {stateRows.map((row) => (
          <tr key={row.label}>
            <th className="text-left font-medium text-muted-foreground">{row.label}</th>
            {buttonVariantOptions.map((variant) => (
              <td key={variant}>
                <Button {...args} {...row.props} variant={variant}>
                  Button
                </Button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

/** Every variant × size. */
export const VariantSizeMatrix: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-3">
      {buttonVariantOptions.map((variant) => (
        <div key={variant} className="flex items-center gap-3">
          <span className="w-24 text-sm text-muted-foreground">{variant}</span>
          {textSizes.map((size) => (
            <Button key={size} {...args} variant={variant} size={size}>
              {size}
            </Button>
          ))}
          {iconSizes.map((size) => (
            <Button key={size} {...args} variant={variant} size={size} aria-label="Add">
              <PlusIcon />
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button");
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Invalid: Story = { args: { "aria-invalid": true } };

/** Keyboard focus shows the ring. */
export const Focused: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
  },
};

export const Clickable: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/**
 * `destructive` in context: the final confirm step of a delete, paired with
 * an `outline` Cancel. The label names the consequence, not just "Delete".
 */
export const DestructiveConfirm: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div
      role="alertdialog"
      aria-labelledby="delete-title"
      aria-describedby="delete-desc"
      className="flex max-w-sm flex-col gap-4 rounded-2xl border border-border bg-background p-5 text-foreground"
    >
      <div className="flex flex-col gap-1">
        <h2 id="delete-title" className="text-base font-semibold">
          Delete “Website redesign”?
        </h2>
        <p id="delete-desc" className="text-sm text-muted-foreground">
          This deletes the project and its 24 files for everyone. You can’t undo this.
        </p>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete project</Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Delete project" })).toHaveAttribute("data-variant", "destructive");
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveAttribute("data-variant", "outline");
  },
};

/**
 * `link` in context: a low-emphasis action inside a line of text that stays
 * on the page (here, undoing an archive). For going somewhere, use a real link.
 */
export const LinkInText: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <p role="status" className="flex flex-wrap items-center gap-x-1 text-sm text-foreground">
      3 conversations archived.
      <Button variant="link" size="sm" className="px-0">
        Undo
      </Button>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const undo = within(canvasElement).getByRole("button", { name: "Undo" });
    await expect(undo.tagName).toBe("BUTTON");
    await expect(undo).toHaveAttribute("data-variant", "link");
  },
};

/**
 * `loading` shows a spinner over the label, keeps the width, stays focusable
 * and ignores clicks. Screen readers still hear the label, with aria-busy.
 */
export const Loading: Story = {
  args: { loading: true, children: "Save changes" },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Save changes" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).not.toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** `asChild` renders the child (here an `<a>`) with button styles and data attributes. */
export const AsChildLink: Story = {
  args: { asChild: true, variant: "outline" },
  render: (args) => (
    <Button {...args}>
      <a href="#docs">Read the docs</a>
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Read the docs" });
    await expect(link).toHaveAttribute("data-slot", "button");
    await expect(within(canvasElement).queryByRole("button")).toBeNull();
  },
};

/**
 * break-ui stress test: Button in a 400px dialog footer, a toolbar row and a
 * 280px sidebar. Flip the bottom switch between demo data and the worst case.
 */
export const StressTest: Story = {
  parameters: { layout: "padded", a11y: { test: "off" } },
  decorators: [withDatasetToggle(buttonDatasets)],
  render: (_args, { globals }) => {
    const dataset = readDataset(globals, buttonDatasets);
    const buttons = dataset === "worst" ? worstButtons : dataset === "one" ? oneButtons : demoButtons;
    return <DialogAndToolbarPage buttons={buttons} />;
  },
};
