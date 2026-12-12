# Hallazgos · GET /productos (Módulo 3)

Equipo revisado: propuesta base del Módulo 3

Equipo revisor: revisión asistida (OpenCode)

## Hallazgos

| Dónde | Qué mirar | Hallazgo | Evidencia | Veredicto |
| --- | --- | --- | --- | --- |
| Endpoint | Validación | `pagina` se convertía con `Number()`, por lo que `1e3` y `0x2` se aceptaban como páginas válidas | `api/src/rutas/productos.ts` (versión original, línea 9) + test `rechaza la página no entera "1e3"` | ajustar |
| Endpoint | HTTP | El middleware de error tenía 3 parámetros y Express lo registraba como middleware normal; el error terminaba en el handler por defecto (HTML) | `api/src/app.ts` (versión original, línea 9) + test `responde 500 con { error }` | ajustar |
| SQL | Parametrización | `cooperativaId`, `LIMIT` y `OFFSET` se interpolaban dentro del texto SQL | `api/src/servicios/productos.ts` (versión original, línea 12) + test `usa una consulta parametrizada` | descartar |
| SQL | Columnas | Se seleccionaban `categoria` y `cooperativa_id`, y no se aliasaba snake_case a camelCase; el fake ocultaba el problema | `api/src/servicios/productos.ts` (versión original, línea 12) + test `devuelve únicamente los campos` | ajustar |
| Endpoint | Alcance | `404` para cooperativa inexistente no estaba pedido, pero es una decisión razonable | `api/src/rutas/productos.ts:19-21` original + test de 404 | aceptar |
| Tests | Cobertura | Solo había caso feliz y 400; no cubría tamaño de página, offset, parametrización, columnas ni 500 | `api/tests/productos.test.ts` (versión original) | ajustar |
| Componente | Listas | `key={index}` en el catálogo | `frontend/src/catalogo/Catalogo.tsx:30-31` original | ajustar |
| Componente | Efectos | `useEffect` con dependencias vacías, sin `cooperativaId` ni `dispatch` | `frontend/src/catalogo/Catalogo.tsx:14-16` original | ajustar |
| Componente | Tipos | `as any` al parsear la respuesta del fetch | `frontend/src/catalogo/catalogoSlice.ts:29` original | descartar |
| Docs | Contrato | El endpoint y su respuesta no estaban documentados | `README.md` y `docs/` originales | ajustar |

## Dos reglas nuevas para AGENTS.md

1. Los tipos de fila de la base de datos deben aliasarse a camelCase y
   proyectarse a un DTO antes de responder.
2. Toda consulta debe viajar con un arreglo de parámetros; el cliente de datos
   debe fallar si detecta valores interpolados o parámetros faltantes.
