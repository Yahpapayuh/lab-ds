import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from "./Button";

describe("Button", () => {
  it("renders a button with the default variant", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("data-slot", "button");
    expect(button).toHaveClass("lab-button", "lab-button--default", "lab-button--size-default");
  });

  it("maps variant and size props to semantic classes", () => {
    render(
      <Button variant="outline" size="icon-sm" aria-label="Add">
        +
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("lab-button--outline", "lab-button--size-icon-sm");
  });

  // The override itself comes from the cascade: component classes live in
  // `@layer components`, below Tailwind's utilities (see theme.test.ts).
  it("appends consumer className after the component classes", () => {
    render(<Button className="bg-red-500">Save</Button>);
    expect(screen.getByRole("button").className).toMatch(/lab-button--default.* bg-red-500$/);
  });

  it("renders the child element when asChild is set", () => {
    render(
      <Button asChild>
        <a href="/docs">Docs</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-slot", "button");
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
