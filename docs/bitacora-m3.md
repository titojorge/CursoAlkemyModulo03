# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

- Herramienta o agente: OpenCode (agente de código).
- Prompt utilizado: revisión y corrección del Paso 1 (`GET /productos`), del
  Paso 2 (catálogo en el front) y registro del Paso 3.
- Rama, commit o Pull Request: no aplica. El proyecto no es un repositorio git,
  así que la revisión se hizo antes de cualquier commit.

## Decisiones sobre el código de la IA

### 1. Endpoint `GET /productos` con SQL interpolado

- Decisión: 🔴 descartar
- Por qué: la regla prohíbe concatenar valores recibidos por HTTP dentro del
  SQL, aunque estén validados. Evidencia: `api/src/servicios/productos.ts`
  línea 12 original (`WHERE cooperativa_id = ${cooperativaId}`). El test de
  protección `usa una consulta parametrizada y pagina de a 20` fallaba con
  `expected 'SELECT ... cooperativa_id = 10 ...' to contain '$1'`.
- Qué cambié: consulta con placeholders `$1`, `$2`, `$3` y arreglo de valores
  `[cooperativaId, 20, desplazamiento]`. El cliente de archivo ahora exige los
  tres parámetros y falla si se los omite.

### 2. Columnas de más y contrato snake_case/camelCase

- Decisión: 🟡 ajustar
- Por qué: se pedían solo las columnas que usa el frontend y la respuesta debía
  respetar `Producto` (camelCase). `categoria` no se renderiza y
  `cooperativa_id`/`imagen_url` no coincidían con el contrato. Evidencia:
  `api/src/servicios/productos.ts` línea 12 original y
  `frontend/src/catalogo/TarjetaProducto.tsx:16-23`; el test de campos recibía
  `['categoria', 'cooperativaId', 'id', 'imagenUrl', 'nombre', 'precio', 'stock']`.
- Qué cambié: `SELECT` solo con `id, nombre, precio, stock, cooperativa_id AS
  "cooperativaId", imagen_url AS "imagenUrl"`, más proyección explícita al DTO
  `ProductoCatalogo`. Se quitó `categoria` también del tipo del frontend.

### 3. Middleware de error con tres parámetros

- Decisión: 🟡 ajustar
- Por qué: Express solo reconoce un manejador de errores si tiene cuatro
  parámetros; con tres, los errores caían en el handler por defecto (HTML).
  Evidencia: `api/src/app.ts` línea 9 original; el test
  `responde 500 con { error } si falla la consulta` recibía `{}`.
- Qué cambié: se agregó el cuarto parámetro (`next`) al middleware.

### 4. Validación de `pagina` y orden de la paginación

- Decisión: 🟡 ajustar
- Por qué: `Number("1e3")` y `Number("0x2")` producían páginas válidas, cuando
  el contrato pide un entero positivo escrito con dígitos. Además
  `LIMIT/OFFSET` sin `ORDER BY` puede repetir u omitir filas entre páginas.
  Evidencia: `api/src/rutas/productos.ts` línea 9 original; los casos `"1e3"` y
  `"0x2"` devolvían 200 en lugar de 400.
- Qué cambié: helper `parsearEnteroPositivo` con `/^\d+$/` y
  `Number.isSafeInteger`, aplicado a `cooperativaId` y `pagina`, más
  `ORDER BY id` y tests del desplazamiento de la página 2.

### 5. `404` para cooperativa inexistente

- Decisión: 🟢 aceptar
- Por qué: no lo pedía el enunciado, pero es una decisión razonable: evita
  devolver un `200` con un array vacío cuando el id no existe. Evidencia:
  `api/src/rutas/productos.ts:29-31` y el test `devuelve 404 si la cooperativa
  no existe`.
- Qué cambié: nada en el comportamiento; se documentó en
  `docs/contrato-get-productos.md`.

### 6. Reglas de frontend (`key`, dependencias y `any`)

- Decisión: 🟡 ajustar; `as any` → 🔴 descartar
- Por qué: `AGENTS.md` prohíbe `any`, `key={index}` y efectos con dependencias
  incompletas. Evidencia: `frontend/src/catalogo/Catalogo.tsx:14-16,30-31` y
  `frontend/src/catalogo/catalogoSlice.ts:29` originales.
- Qué cambié: `key={producto.id}`, dependencias `[dispatch, cooperativaId]` y
  `as Producto[]`. Se agregó un test que verifica que se vuelve a pedir el
  catálogo al cambiar de cooperativa.

### 7. Slice, tarjeta y estilos del Paso 2

- Decisión: 🟢 aceptar el slice; 🟡 ajustar tests y estilos
- Por qué: el slice ya manejaba `pending`, `fulfilled` y `rejected`, los hooks
  estaban tipados y `TarjetaProducto` mostraba nombre, precio y stock. Faltaban
  tests de los tres estados del slice, el caso con stock disponible y estilos
  del contenedor. Evidencia:
  `frontend/src/catalogo/catalogoSlice.ts:18-51`, `hooks.ts:4-5` y
  `Catalogo.tsx:26-36`.
- Qué cambié: `catalogoSlice.test.ts` con los tres estados, dos tests de
  `TarjetaProducto` (con stock y «Sin stock»), `Catalogo.module.css`, y
  `role="status"` en la carga.

### 8. Aislamiento entre tests de frontend

- Decisión: 🟡 ajustar
- Por qué: al sumar un segundo render en el mismo archivo, el DOM del test
  anterior quedaba montado y `not.toBeInTheDocument()` fallaba. Evidencia:
  `frontend/vitest.setup.ts` no ejecutaba `cleanup()` y el `include` de Vitest
  solo aceptaba `.test.tsx`.
- Qué cambié: `afterEach(cleanup)` en el setup y el `include` ahora acepta
  tests `.ts` y `.tsx`.

## Prueba de los tests

### Prueba 1 · Romper la regla de SQL parametrizado

Se reintrodujo a propósito la interpolación de `cooperativaId` en
`api/src/servicios/productos.ts` (`WHERE cooperativa_id = ${cooperativaId}`),
manteniendo el resto de la consulta parametrizada, y se ejecutó
`npm run test:api`.

```text
❯ api/tests/productos.test.ts (14 tests | 1 failed)
  × GET /productos > usa una consulta parametrizada y pagina de a 20
    → expected '\n    SELECT id, nombre, precio, stoc…' to contain '$1'

Received:
    SELECT id, nombre, precio, stock,
           cooperativa_id AS "cooperativaId",
           imagen_url AS "imagenUrl"
    FROM productos
    WHERE cooperativa_id = 10
    ORDER BY id
    LIMIT $2 OFFSET $3

Tests  1 failed | 13 passed (14)
```

El test de protección atrapó la regresión y solo falló el caso que cubre la
regla violentada. Se revirtió el cambio y la suite volvió a 14/14.

### Prueba 2 · Romper la regla de «Sin stock»

Se reemplazó a propósito la condición de `TarjetaProducto` por
`Stock: ${producto.stock}` (sin el caso de stock 0) y se ejecutó
`npm run test:frontend`.

```text
❯ frontend/src/catalogo/TarjetaProducto.test.tsx (2 tests | 1 failed)
  × TarjetaProducto > muestra la leyenda cuando no hay stock
    → Unable to find an element with the text: Sin stock.
      <p>Stock: 0</p>

Tests  1 failed | 6 passed (7)
```

El test de Testing Library detectó la regla de negocio rota. Se revirtió el
cambio y la suite volvió a 7/7.

### Verificación posterior a las pruebas

```text
npm test      → API 14/14 · frontend 7/7
npm run lint  → api y frontend sin errores de TypeScript
```

## Lo que sumaría al AGENTS.md

1. Exigir que las filas se aliasen a camelCase y se proyecten a un DTO antes de
   responder.
2. Exigir que el cliente de datos falle ante parámetros faltantes o valores
   interpolados, para que el fake no oculte el problema.
