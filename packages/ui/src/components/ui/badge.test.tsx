import { render, screen } from "@testing-library/react";

import { Badge } from "./badge";

describe("Badge", () => {
  it("renders a span with the default variant", () => {
    render(<Badge>New</Badge>);
    const badge = screen.getByText("New").closest("[data-slot=badge]")!;
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveAttribute("data-variant", "default");
    expect(badge).toHaveClass("bg-primary");
  });

  it("applies the requested variant", () => {
    render(<Badge variant="outline">Draft</Badge>);
    expect(screen.getByText("Draft").closest("[data-slot=badge]")).toHaveClass("border-border");
  });

  it("merges consumer className over variant classes", () => {
    render(<Badge className="bg-red-500">New</Badge>);
    const badge = screen.getByText("New").closest("[data-slot=badge]");
    expect(badge).toHaveClass("bg-red-500");
    expect(badge).not.toHaveClass("bg-primary");
  });

  it("renders the child element when asChild is set", () => {
    render(
      <Badge asChild>
        <a href="/new">New</a>
      </Badge>,
    );
    expect(screen.getByRole("link", { name: "New" })).toHaveAttribute("data-slot", "badge");
  });

  it("wraps text in a truncating label and titles the badge with it", () => {
    render(<Badge>Invitation expired 12 days ago</Badge>);
    const label = screen.getByText("Invitation expired 12 days ago");
    expect(label).toHaveAttribute("data-slot", "badge-label");
    expect(label.parentElement).toHaveAttribute("title", "Invitation expired 12 days ago");
  });

  it("renders no label for an empty string, so empty:hidden applies", () => {
    const { container } = render(<Badge>{""}</Badge>);
    expect(container.querySelector("[data-slot=badge]")).toBeEmptyDOMElement();
  });
});
