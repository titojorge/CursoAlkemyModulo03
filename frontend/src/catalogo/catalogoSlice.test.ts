import { describe, expect, it } from "vitest";
import type { Producto } from "../types.js";
import reducer, { cargarProductos } from "./catalogoSlice.js";

const producto: Producto = {
  id: 1,
  nombre: "Miel de monte",
  precio: 1200,
  stock: 8,
  cooperativaId: 10,
  imagenUrl: "/images/miel.jpg",
};

describe("catalogoSlice", () => {
  it("queda en carga cuando el thunk inicia", () => {
    const estado = reducer(undefined, cargarProductos.pending("solicitud-1", 10));

    expect(estado).toMatchObject({
      productos: [],
      estado: "cargando",
      error: null,
    });
  });

  it("guarda los productos cuando el thunk resuelve", () => {
    const estado = reducer(
      undefined,
      cargarProductos.fulfilled([producto], "solicitud-1", 10),
    );

    expect(estado).toMatchObject({
      productos: [producto],
      estado: "listo",
      error: null,
    });
  });

  it("registra el error cuando el thunk falla", () => {
    const estado = reducer(
      undefined,
      cargarProductos.rejected(new Error("fallo de red"), "solicitud-1", 10),
    );

    expect(estado).toMatchObject({
      productos: [],
      estado: "error",
      error: "No pudimos cargar el catálogo",
    });
  });
});
