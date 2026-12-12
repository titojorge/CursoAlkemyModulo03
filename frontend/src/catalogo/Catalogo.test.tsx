import { Provider } from "react-redux";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalogo } from "./Catalogo.js";
import { store } from "../store.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Catalogo", () => {
  it("muestra los productos recibidos por la API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            id: 1,
            nombre: "Miel de monte",
            precio: 1200,
            stock: 8,
            cooperativaId: 10,
            imagenUrl: "/images/miel.jpg",
          },
        ],
      }),
    );

    render(
      <Provider store={store}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    expect(await screen.findByRole("heading", { name: "Miel de monte" })).toBeVisible();
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith("/productos?cooperativaId=10&pagina=1"),
    );
  });

  it("vuelve a pedir los productos cuando cambia la cooperativa", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal("fetch", fetchMock);

    const { rerender } = render(
      <Provider store={store}>
        <Catalogo cooperativaId={10} />
      </Provider>,
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/productos?cooperativaId=10&pagina=1"),
    );

    rerender(
      <Provider store={store}>
        <Catalogo cooperativaId={20} />
      </Provider>,
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/productos?cooperativaId=20&pagina=1"),
    );
  });
});
