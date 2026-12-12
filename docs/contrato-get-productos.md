# Contrato · GET /productos

## Ruta

```text
GET /productos?cooperativaId=<id>&pagina=<n>
```

## Parámetros de consulta

| Parámetro | Obligatorio | Regla | Ejemplo |
| --- | --- | --- | --- |
| `cooperativaId` | Sí | Entero positivo, solo dígitos | `10` |
| `pagina` | No (default `1`) | Entero positivo, solo dígitos | `2` |

- Se rechazan valores repetidos (arrays), vacíos, decimales, negativos, cero y
  notaciones como `1e3` u `0x2`.
- La paginación es fija: **20 productos por página**.
- El orden es determinista por `id` ascendente.

## Respuesta `200 OK`

Devuelve un array de `ProductoCatalogo`. Solo se incluyen las columnas que
consume el frontend:

```json
[
  {
    "id": 1,
    "nombre": "Miel de monte",
    "precio": 1200,
    "stock": 8,
    "cooperativaId": 10,
    "imagenUrl": "/images/miel.jpg"
  }
]
```

## Errores

| HTTP | Cuerpo | Cuándo |
| --- | --- | --- |
| `400` | `{ "error": "cooperativaId inválido" }` | Falta, no es entero positivo o viene repetido |
| `400` | `{ "error": "pagina inválida" }` | No es entero positivo |
| `404` | `{ "error": "Cooperativa no encontrada" }` | El id es válido pero no existe |
| `500` | `{ "error": "Error interno" }` | Falla la consulta a datos |

## Implementación

- Ruta: `api/src/rutas/productos.ts` (valida HTTP y delega).
- Servicio: `api/src/servicios/productos.ts` (paginación y SQL).
- Tipos: `api/src/tipos.ts` → `ProductoCatalogo`.
- La consulta usa **placeholders** (`$1`, `$2`, `$3`) y los valores viajan en
  un arreglo separado. El `cooperativaId` nunca se interpola en el texto SQL.
- Las columnas snake_case se aliasan a camelCase (`cooperativa_id AS
  "cooperativaId"`, `imagen_url AS "imagenUrl"`) para respetar el contrato del
  frontend.
- El servicio proyecta la respuesta al DTO para que no se filtren columnas
  internas (por ejemplo `categoria`).
