import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../src/App";

describe("home", () => {
  it("muestra el título del juego", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("El último");
  });

  it("invita a jugar con doce publicaciones", () => {
    render(<App />);
    expect(screen.getByText(/doce publicaciones/i)).toBeTruthy();
  });
});
