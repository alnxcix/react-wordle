import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { WORDS } from "./game";

afterEach(cleanup);

test("plays a round with both keyboards and reveals the definition only at the end", async () => {
  const save = { secret: "crane", guesses: [], seen: [] };
  localStorage.setItem("react-wordle:save", JSON.stringify(save));
  const user = userEvent.setup();
  render(<App />);
  const definition = WORDS.crane?.definition as string;

  await user.keyboard("zzzzz{Enter}");
  expect(screen.getByRole("status").textContent).toBe("Not in word list");

  await user.keyboard("{Backspace>5/}train{Enter}");
  expect(screen.queryByText(definition, { exact: false })).toBeNull();
  expect(await screen.findByRole("button", { name: "t, absent" }, { timeout: 2000 })).toBeTruthy();

  for (const key of ["c", "r, correct", "a, correct", "n, present", "e", "Enter"]) {
    await user.click(screen.getByRole("button", { name: key }));
  }
  expect(screen.getByRole("status").textContent).toBe("Guess 2 of 6"); // still turning the tiles
  expect(await screen.findByText(definition, { exact: false }, { timeout: 2000 })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Solved in 2 tries!");

  await user.click(screen.getByText("Show all meanings"));
  expect(await screen.findByText(/mechanical lifting machine/)).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Play again" }));
  expect(screen.getByRole("status").textContent).toBe("Guess 1 of 6");
  expect(screen.queryByText(definition, { exact: false })).toBeNull();
});
