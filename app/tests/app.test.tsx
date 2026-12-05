import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";

describe("partida", () => {
  beforeEach(() => localStorage.clear());

  it("muestra las 12 publicaciones del día", () => {
    render(<App />);
    expect(screen.getAllByRole("article")).toHaveLength(12);
  });

  it("no permite enviar hasta marcar las 12", () => {
    render(<App />);
    const submit = screen.getByRole("button", { name: /faltan 12/i });
    expect(submit).toBeDisabled();
    expect(screen.getByText("0/12 marcados")).toBeTruthy();
  });

  it("marca un post y permite desmarcarlo", async () => {
    const user = userEvent.setup();
    render(<App />);

    const firstHuman = screen.getAllByRole("button", { name: /Marcar como humano/i })[0];
    await user.click(firstHuman);
    expect(firstHuman).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1/12 marcados")).toBeTruthy();

    await user.click(firstHuman);
    expect(firstHuman).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("0/12 marcados")).toBeTruthy();
  });
});
