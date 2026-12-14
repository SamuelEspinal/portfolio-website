import { rayTracingMath } from "./rayTracingMath";
import katex from "katex";

test("renders every ray tracing equation without invalid math", () => {
  const equations = Object.values(rayTracingMath).flat();
  expect(equations.length).toBeGreaterThan(15);
  for (const math of equations) {
    expect(() =>
      katex.renderToString(math.equation, { throwOnError: true, trust: false }),
    ).not.toThrow();
  }
});
