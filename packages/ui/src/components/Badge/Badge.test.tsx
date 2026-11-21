import { render, screen } from "@testing-library/react";

import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders a span with the default variant", () => {
    render(<Badge>New</Badge>);
    const badge = screen.getByText("New").closest("[data-slot=badge]")!;
    expect(badge.tagName).toBe("SPAN");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveAttribute("data-variant", "default");
    expect(badge).toHaveClass("lab-badge", "lab-badge--default");
  });

  it("applies the requested variant", () => {
    render(<Badge variant="outline">Draft</Badge>);
    expect(screen.getByText("Draft").closest("[data-slot=badge]")).toHaveClass("lab-badge--outline");
  });

  it("appends consumer className after the component classes", () => {
    render(<Badge className="bg-red-500">New</Badge>);
    const badge = screen.getByText("New").closest("[data-slot=badge]")!;
    expect(badge.className).toMatch(/lab-badge--default.* bg-red-500$/);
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
    expect(label).toHaveClass("lab-badge__label");
    expect(label.parentElement).toHaveAttribute("title", "Invitation expired 12 days ago");
  });

  it("warns once that the link variant is deprecated", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <>
        <Badge variant="link">One</Badge>
        <Badge variant="link">Two</Badge>
      </>,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/variant="link" is deprecated/);
    warn.mockRestore();
  });

  it("warns once that the ghost variant is deprecated", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <>
        <Badge variant="ghost">One</Badge>
        <Badge variant="ghost">Two</Badge>
      </>,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toMatch(/variant="ghost" is deprecated/);
    warn.mockRestore();
  });

  it("does not warn for supported variants", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Badge variant="secondary">Draft</Badge>);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("renders no label for an empty string, so empty:hidden applies", () => {
    const { container } = render(<Badge>{""}</Badge>);
    expect(container.querySelector("[data-slot=badge]")).toBeEmptyDOMElement();
  });
});
