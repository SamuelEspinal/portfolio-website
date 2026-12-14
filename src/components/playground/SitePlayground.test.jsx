import { fireEvent, render, screen } from "@testing-library/react";
import SitePlayground from "./SitePlayground";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("style");
});

test("theme dial applies and saves an accent, then reset restores orange", () => {
  render(<SitePlayground />);
  fireEvent.change(screen.getByLabelText("Accent color"), { target: { value: "200" } });
  const accent = document.documentElement.style.getPropertyValue("--accent");
  expect(accent).toMatch(/^#[0-9a-f]{6}$/);
  expect(accent).not.toBe("#fca311");
  expect(JSON.parse(localStorage.getItem("portfolio-accent")).color).toBe(accent);
  expect(document.documentElement.style.getPropertyValue("--cursor-slider")).toContain(
    "data:image/svg+xml",
  );
  fireEvent.click(screen.getByRole("button", { name: "Reset to default" }));
  expect(document.documentElement.style.getPropertyValue("--accent")).toBe("#fca311");
  expect(localStorage.getItem("portfolio-accent")).toBeNull();
});

test("restores a saved color on the next visit", () => {
  localStorage.setItem("portfolio-accent", JSON.stringify({ hue: 200, color: "#49aadd" }));
  render(<SitePlayground />);
  expect(document.documentElement.style.getPropertyValue("--accent")).toBe("#49aadd");
  expect(screen.getByLabelText("Accent color")).toHaveValue("200");
});

test("theme box stays open inside and closes on outside click", () => {
  const { container } = render(<SitePlayground />);
  const details = container.querySelector("details");
  details.open = true;
  fireEvent.pointerDown(screen.getByLabelText("Accent color"));
  expect(details.open).toBe(true);
  fireEvent.pointerDown(document.body);
  expect(details.open).toBe(false);
});

test("rainbow mode can be enabled and reset to the default theme", () => {
  render(<SitePlayground />);
  const toggle = screen.getByRole("switch", { name: "Rainbow mode" });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(document.documentElement.dataset.rainbow).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Reset to default" }));
  expect(toggle).toHaveAttribute("aria-checked", "false");
  expect(document.documentElement.dataset.rainbow).toBeUndefined();
  expect(document.documentElement.style.getPropertyValue("--accent")).toBe("#fca311");
});
