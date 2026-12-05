import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";

describe("run", () => {
  beforeEach(() => localStorage.clear());

  it("arranca una run y muestra un encuentro", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /descender/i }));

    expect(screen.getByText(/encuentro/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /humano/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /agente/i })).toBeTruthy();
  });

  it("tras leer, abre combate o revelación", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /descender/i }));
    await user.click(screen.getByRole("button", { name: /agente/i }));

    const spin = screen.queryByRole("button", { name: /girar/i });
    const next = screen.queryByRole("button", { name: /continuar/i });
    expect(spin ?? next).toBeTruthy();
  });

  it("retoma la run guardada al recargar", async () => {
    const user = userEvent.setup();
    const first = render(<App />);

    await user.click(screen.getByRole("button", { name: /descender/i }));
    await user.click(screen.getByRole("button", { name: /agente/i }));
    const before = screen.queryByRole("button", { name: /girar/i })
      ? "battle"
      : "reveal";

    first.unmount();
    render(<App />);

    if (before === "battle") {
      expect(screen.getByRole("button", { name: /girar/i })).toBeTruthy();
    } else {
      expect(screen.getByText(/revelación|victoria/i)).toBeTruthy();
    }
  });
});
