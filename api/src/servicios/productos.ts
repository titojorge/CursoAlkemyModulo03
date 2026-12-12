import { db } from "../db/cliente.js";
import type { ProductoCatalogo } from "../tipos.js";

const PRODUCTOS_POR_PAGINA = 20;

export async function listarProductos(
  cooperativaId: number,
  pagina: number,
): Promise<ProductoCatalogo[]> {
  const desplazamiento = (pagina - 1) * PRODUCTOS_POR_PAGINA;

  const consulta = `
    SELECT id, nombre, precio, stock,
           cooperativa_id AS "cooperativaId",
           imagen_url AS "imagenUrl"
    FROM productos
    WHERE cooperativa_id = $1
    ORDER BY id
    LIMIT $2 OFFSET $3
  `;

  const resultado = await db.query<ProductoCatalogo>(consulta, [
    cooperativaId,
    PRODUCTOS_POR_PAGINA,
    desplazamiento,
  ]);

  return resultado.rows.map((producto) => ({
    id: producto.id,
    nombre: producto.nombre,
    precio: producto.precio,
    stock: producto.stock,
    cooperativaId: producto.cooperativaId,
    imagenUrl: producto.imagenUrl,
  }));
}
