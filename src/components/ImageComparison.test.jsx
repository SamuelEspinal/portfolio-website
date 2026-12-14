import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ImageComparison from "./ImageComparison";

const images = [
  { image: "/before.png", imageAlt: "Noisy render", caption: "8 samples" },
  { image: "/after.png", imageAlt: "Smooth render", caption: "512 samples" },
];
const dimensions = new Map(images.map((image) => [image.image, { width: 960, height: 540 }]));

test("reveals the images at both slider endpoints", () => {
  const { container } = render(
    <ImageComparison images={images} dimensions={dimensions} label="Sampling" onOpen={() => {}} />,
  );
  const slider = screen.getByRole("slider", { name: "Sampling image comparison" });
  expect(slider).toHaveValue("50");
  fireEvent.change(slider, { target: { value: "0" } });
  expect(container.querySelector(".image-comparison-before")).toHaveStyle({
    clipPath: "inset(0 100% 0 0)",
  });
  fireEvent.change(slider, { target: { value: "100" } });
  expect(container.querySelector(".image-comparison-before")).toHaveStyle({
    clipPath: "inset(0 0% 0 0)",
  });
  expect(slider).toHaveAttribute("aria-valuetext", "100% before, 0% after");
});

test("keeps full-size image viewing available", async () => {
  const onOpen = vi.fn();
  render(
    <ImageComparison images={images} dimensions={dimensions} label="Sampling" onOpen={onOpen} />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Enlarge image. Smooth render" }));
  expect(onOpen).toHaveBeenCalledWith(images[1]);
  await userEvent.click(screen.getByRole("button", { name: "Enlarge image. Noisy render" }));
  expect(onOpen).toHaveBeenLastCalledWith(images[0]);
});
