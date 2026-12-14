import { render, screen } from "@testing-library/react";
import MathVariables from "./MathVariables";

test("highlights symbols and expressions without changing the wording", () => {
  const text = "A point uses A_i and Y(L_i). It is not part of albedo.";
  const { container } = render(<MathVariables text={text} variables={["A", "A_i", "Y(L_i)"]} />);
  expect(container.textContent).toBe(text);
  expect([...container.querySelectorAll(".math-variable")].map((node) => node.textContent)).toEqual(
    ["A_i", "Y(L_i)"],
  );
});

test("distinguishes the triangle vertex A from an ordinary article", () => {
  render(
    <MathVariables
      text="A, B, and C are vertices. Subtracting A from B gives an edge."
      variables={["A", "B", "C"]}
    />,
  );
  expect(screen.getAllByText("A", { selector: ".math-variable" })).toHaveLength(2);
});
