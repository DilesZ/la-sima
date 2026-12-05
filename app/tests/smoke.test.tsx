import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../src/App";

describe("portada", () => {
  it("muestra el título del juego", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("sima");
  });

  it("invita a descender y explica la run", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /descender/i })).toBeTruthy();
    expect(screen.getByText(/8 salas/i)).toBeTruthy();
  });
});
