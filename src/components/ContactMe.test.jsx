import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import emailjs from "emailjs-com";
import ContactMe from "./ContactMe";

vi.mock("emailjs-com", () => ({ default: { send: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

async function fillForm(user) {
  await user.type(screen.getByLabelText("Your Name"), "Sam");
  await user.type(screen.getByLabelText("Your Email"), "sam@example.com");
  await user.type(screen.getByLabelText("Your Message"), "Hello!");
}

test("prevents duplicate sends and confirms success", async () => {
  let resolveSend;
  emailjs.send.mockReturnValue(
    new Promise((resolve) => {
      resolveSend = resolve;
    }),
  );
  const user = userEvent.setup();
  render(<ContactMe />);
  await fillForm(user);
  await user.dblClick(screen.getByRole("button", { name: "Send" }));
  expect(emailjs.send).toHaveBeenCalledTimes(1);
  expect(emailjs.send).toHaveBeenCalledWith(
    expect.any(String),
    expect.any(String),
    { name: "Sam", email: "sam@example.com", message: "Hello!" },
    expect.any(String),
  );
  expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
  await act(async () => resolveSend({ status: 200 }));
  expect(screen.getByRole("status")).toHaveTextContent("Your message has been sent");
  expect(screen.getByLabelText("Your Message")).toHaveValue("");
  expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
});

test("preserves the message on failure and allows retry", async () => {
  emailjs.send.mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValueOnce({});
  const user = userEvent.setup();
  render(<ContactMe />);
  await fillForm(user);
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Failed to send");
  expect(screen.getByLabelText("Your Message")).toHaveValue("Hello!");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(screen.getByRole("status")).toHaveTextContent("Your message has been sent");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
