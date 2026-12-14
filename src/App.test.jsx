import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

beforeEach(() => {
  window.history.replaceState({}, "", "/projects");
});

test("shows accessible links for both projects", () => {
  render(<App />);
  const card = screen.getByRole("link", { name: "Scorpion Chess" });
  expect(card).toHaveAttribute("href", "/projects/scorpion-chess");
  expect(card).toHaveAccessibleDescription(
    "A chess game with a smart bot you can play against. Built with Java.",
  );
  expect(within(card).getByRole("heading", { name: "Scorpion Chess" })).toBeVisible();
  expect(
    screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href").startsWith("/projects/")),
  ).toEqual([card, screen.getByRole("link", { name: "Ray Tracing" })]);
});

test("opens Scorpion Chess when the project card is clicked", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("link", { name: "Scorpion Chess" }));
  expect(window.location.pathname).toBe("/projects/scorpion-chess");
  expect(screen.getByRole("heading", { name: "Scorpion Chess" })).toBeVisible();
  expect(
    screen.getByRole("link", { name: /challenge scorpion chess on lichess/i }),
  ).toHaveAttribute("href", "https://lichess.org/?user=ScorpionChessBOT#friend");
  expect(screen.queryByRole("link", { name: /download/i })).not.toBeInTheDocument();
});

test("opens Scorpion Chess with the keyboard", async () => {
  const user = userEvent.setup();
  render(<App />);
  const card = screen.getByRole("link", { name: "Scorpion Chess" });
  for (let attempt = 0; attempt < 10 && document.activeElement !== card; attempt++) {
    await user.tab();
  }
  expect(card).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(window.location.pathname).toBe("/projects/scorpion-chess");
  expect(screen.getByRole("heading", { name: "Scorpion Chess" })).toBeVisible();
});

test("shows a useful missing-page screen", () => {
  window.history.replaceState({}, "", "/missing-page");
  render(<App />);
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
});

test.each(["/projects/rpg-game", "/projects/shakespeare-ai"])(
  "redirects retired project %s to Projects",
  (path) => {
    window.history.replaceState({}, "", path);
    render(<App />);
    expect(window.location.pathname).toBe("/projects");
    expect(screen.getByRole("link", { name: "Scorpion Chess" })).toBeVisible();
  },
);

test("opens the Ray Tracing project scaffold", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("link", { name: "Ray Tracing" }));
  expect(window.location.pathname).toBe("/projects/ray-tracing");
  expect(screen.getByRole("heading", { name: "Ray Tracing" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Deep Dive into the Code" })).toBeVisible();
});
