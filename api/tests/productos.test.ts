import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/db/cliente.js";

const CAMPOS_PRODUCTO = [
  "cooperativaId",
  "id",
  "imagenUrl",
  "nombre",
  "precio",
  "stock",
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /productos", () => {
  it("devuelve únicamente los campos que consume el frontend", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: 1 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toMatchObject({
      nombre: "Miel de monte",
      cooperativaId: 10,
    });

    for (const producto of response.body) {
      expect(Object.keys(producto).sort()).toEqual(CAMPOS_PRODUCTO);
    }
  });

  it("usa una consulta parametrizada y pagina de a 20", async () => {
    const consulta = vi.spyOn(db, "query");

    await request(app).get("/productos").query({ cooperativaId: 10, pagina: 1 });

    expect(consulta).toHaveBeenCalledTimes(1);
    const [sql, valores] = consulta.mock.calls[0];
    expect(sql).toContain("$1");
    expect(sql).toContain("$2");
    expect(sql).toContain("$3");
    expect(sql).not.toContain("cooperativa_id = 10");
    expect(valores).toEqual([10, 20, 0]);
  });

  it("calcula el desplazamiento de la página 2", async () => {
    const consulta = vi.spyOn(db, "query");

    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: 2 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(consulta.mock.calls[0][1]).toEqual([10, 20, 20]);
  });

  it("rechaza un cooperativaId inválido", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: "abc" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("rechaza la ausencia de cooperativaId", async () => {
    const response = await request(app).get("/productos");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("rechaza un cooperativaId repetido", async () => {
    const response = await request(app).get(
      "/productos?cooperativaId=10&cooperativaId=20",
    );

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "cooperativaId inválido" });
  });

  it("rechaza una página inválida", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10, pagina: 0 });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "pagina inválida" });
  });

  it.each(["1e3", "0x2", "2.5", "-1", ""])(
    "rechaza la página no entera %j",
    async (pagina) => {
      const response = await request(app)
        .get("/productos")
        .query({ cooperativaId: 10, pagina });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: "pagina inválida" });
    },
  );

  it("devuelve 404 si la cooperativa no existe", async () => {
    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 999 });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Cooperativa no encontrada" });
  });

  it("responde 500 con { error } si falla la consulta", async () => {
    vi.spyOn(db, "query").mockImplementation(() =>
      Promise.reject(new Error("fallo de base")),
    );

    const response = await request(app)
      .get("/productos")
      .query({ cooperativaId: 10 });

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Error interno" });
  });
});
