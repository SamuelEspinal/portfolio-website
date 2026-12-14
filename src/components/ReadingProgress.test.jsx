import { readingPercentage } from "./ReadingProgress";

test("tracks article reading independently of the footer", () => {
  expect(readingPercentage(100, 2000, 100, 800)).toBe(0);
  expect(readingPercentage(-550, 2000, 100, 800)).toBe(50);
  expect(readingPercentage(-1200, 2000, 100, 800)).toBe(100);
  expect(readingPercentage(-1600, 2000, 100, 800)).toBe(100);
  expect(readingPercentage(200, 2000, 100, 800)).toBe(0);
});

test("treats a project that fits the viewport as fully visible", () => {
  expect(readingPercentage(100, 500, 100, 800)).toBe(100);
});
