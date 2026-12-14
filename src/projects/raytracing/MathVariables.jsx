import React from "react";

// Scope symbols to each equation so ordinary prose is not highlighted accidentally.
export const equationVariables = {
  "deep-dive": [
    ["D", "t"],
    ["theta", "h", "W", "H", "w", "x", "y", "u", "v"],
  ],
  intersections: [
    ["C", "r", "O", "tD", "a", "b", "c", "4ac", "t", "6t"],
    ["A", "B", "C", "E1", "E2", "t", "u", "v"],
  ],
  "light-bounces": [["Epsilon", "T"]],
  sampling: [
    ["L", "N", "Sigma"],
    ["i", "j", "W", "H", "xi"],
    ["f_r", "rho", "Theta", "p(D)"],
  ],
  reflections: [
    ["N", "D"],
    ["Alpha", "mu", "xi", "n", "w"],
  ],
  "depth-of-field": [["z_f", "D_z", "t_f", "D", "P_f", "a", "xi", "eta", "A"]],
  "direct-light": [["K", "A", "p_A", "V", "T", "rho", "L_e"]],
  "mesh-and-bvh": [["X", "Y", "Z", "t"]],
  "better-search": [["x", "y", "z", "2(xy + xz + yz)"]],
  cuda: [["S"]],
  precision: [["t"]],
  "city-lighting": [["A_i", "Y(L_i)", "n", "p_i", "A_i"]],
  "wet-pavement": [
    ["F_0", "Mu", "mu", "F"],
    ["Delta x", "delta z", "r_x", "r_z", "t", "w", "F", "Fw"],
  ],
};

export default function MathVariables({ text, variables = [] }) {
  if (!variables.length) return text;
  const tokens = [...new Set(variables)].sort((a, b) => b.length - a.length);
  const escaped = tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp("(?<![A-Za-z0-9_])(" + escaped.join("|") + ")(?![A-Za-z0-9_])", "g");
  const parts = [];
  let previous = 0;
  for (const match of text.matchAll(pattern)) {
    // An indefinite article at the start of a sentence is still prose.
    if (
      match[0] === "A" &&
      (match.index === 0 || /[.!?]\s$/.test(text.slice(0, match.index))) &&
      /^\s+[a-z]/.test(text.slice(match.index + 1))
    )
      continue;
    parts.push(text.slice(previous, match.index));
    parts.push(
      <span className="math-variable" key={match.index}>
        {match[0]}
      </span>,
    );
    previous = match.index + match[0].length;
  }
  parts.push(text.slice(previous));
  return <>{parts}</>;
}
