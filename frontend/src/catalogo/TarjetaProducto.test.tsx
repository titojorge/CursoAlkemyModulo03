import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto.js";

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock disponible", () => {
    render(
      <TarjetaProducto
        producto={{
          id: 1,
          nombre: "Miel de monte",
          precio: 1200,
          stock: 8,
          cooperativaId: 10,
          imagenUrl: "/images/miel.jpg",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Miel de monte" }),
    ).toBeVisible();
    expect(screen.getByRole("img", { name: "Miel de monte" })).toHaveAttribute(
      "src",
      "/images/miel.jpg",
    );
    expect(screen.getByText(/1\.200/)).toBeVisible();
    expect(screen.getByText("Stock: 8")).toBeVisible();
    expect(screen.queryByText("Sin stock")).not.toBeInTheDocument();
  });

  it("muestra la leyenda cuando no hay stock", () => {
    render(
      <TarjetaProducto
        producto={{
          id: 3,
          nombre: "Cerámica artesanal",
          precio: 2000,
          stock: 0,
          cooperativaId: 20,
          imagenUrl: "/images/ceramica.jpg",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Cerámica artesanal" }),
    ).toBeVisible();
    expect(screen.getByText(/2\.000/)).toBeVisible();
    expect(screen.getByText("Sin stock")).toBeVisible();
    expect(screen.queryByText(/Stock:/)).not.toBeInTheDocument();
  });
});
