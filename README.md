## Autor

Diego Ñañez

# Prueba Técnica Devsu — Automatización E2E + API

Proyecto que resuelve los dos ejercicios de la prueba técnica en un mismo repositorio:

- **E2E (Opción 2):** flujo de compra en [saucedemo.com](https://www.saucedemo.com/)
- **API (Opción 2):** CRUD de Mascotas en [petstore.swagger.io](https://petstore.swagger.io/)

Stack: **Playwright Test** sobre **TypeScript**. Un único `playwright.config.ts` con dos `projects` (e2e y api).

---

## Sobre la elección de Playwright

La prueba sugería Serenity, Cypress o Selenium WebDriver para E2E y Karate o Cypress para API. Se usó Playwright por tres razones concretas:

1. Trae `APIRequestContext` nativo, así el módulo de API y el de E2E comparten runner, sintaxis y reporte. Una sola dependencia en lugar de dos stacks.
2. Las acciones (`click`, `fill`, `expect`) tienen auto-waiting, lo que reduce los `wait` y `sleep` explícitos que suelen generar flakiness en Selenium.
3. TypeScript estricto desde el inicio: los payloads (`Pet`, `BuyerInfo`) están tipados, y los errores aparecen en compilación antes de ejecutar el test.

Los criterios de evaluación (claridad, mantenibilidad, reportes) se cumplen con cualquiera de las herramientas. La decisión fue de scope: minimizar dependencias y mantener el proyecto chico.

---

## Estructura

```
prueba_devsu/
├── tests/
│   ├── e2e/
│   │   └── saucedemo.spec.ts        Flujo de compra (8 tests)
│   └── api/
│       └── petstore.spec.ts         CRUD de mascotas (6 tests)
├── pages/                           Page Objects (POM con herencia)
│   ├── Login.ts
│   ├── Inventory.ts
│   ├── Cart.ts
│   ├── Checkout.ts
│   ├── Overview.ts
│   └── Complete.ts
├── selectors/                       Selectores centralizados por tipo de UI
│   ├── Buttons.ts
│   ├── Fields.ts
│   ├── Alerts.ts
│   ├── Containers.ts
│   └── index.ts                     Clase facade que agrupa los selectores
├── index.ts                         test.extend con todos los Page Objects como fixtures
├── playwright.config.ts             Config único, 2 projects (e2e + api)
├── package.json
├── tsconfig.json
├── README.md                        (Este archivo)
├── readme.txt                       Instrucciones de ejecución (formato plano)
└── conclusiones.txt                 Hallazgos y decisiones técnicas
```

### Patrón de organización

- Los **selectores viven por tipo** (Buttons, Fields, Alerts, Containers), no por página. Si un input aparece en dos vistas, se declara una sola vez.
- Las **Pages extienden** la clase `Locators` del barrel `selectors/index.ts`, así heredan `this.Buttons.X`, `this.Fields.Y`, etc. Cada Page agrega solo URLs y lógica de negocio.
- El `index.ts` raíz expone un `test` extendido con cada Page como fixture, para que los specs los reciban inyectados.

---

## Requisitos

- Node.js 18 o superior (probado en 22.14.0)
- npm 9 o superior

---

## Instalación

```bash
git clone <https://github.com/Factor543/prueba_devsu.git>
cd prueba_devsu
npm install 
npx playwright install chromium
```

---

## Ejecución

| Comando             | Qué hace                                   |
|---------------------|--------------------------------------------|
| `npm test`          | Corre E2E + API                            |
| `npm run test:e2e`  | Solo el módulo E2E (SauceDemo)             |
| `npm run test:api`  | Solo el módulo API (Petstore)              |
| `npm run report`    | Abre el último reporte HTML generado       |

Tras la ejecución, el reporte queda en `playwright-report/` y se abre con:

```bash
npx playwright show-report
```

---

## Módulo E2E — SauceDemo

Archivo: `tests/e2e/saucedemo.spec.ts`

Cubre el flujo completo de la consigna:

1. Login con `standard_user` / `secret_sauce`
2. Agregar dos productos al carrito (Backpack + Bike Light)
3. Visualizar el carrito y validar contenido
4. Completar el formulario de checkout (nombre, apellido, código postal)
5. Finalizar la compra hasta el mensaje **"Thank you for your order!"**

### Tests

**Describe principal — Flujo de compra E2E (5 tests):**
- Login redirige a Products
- Agregar dos productos actualiza el badge a 2
- Visualizar el carrito muestra los productos
- Completar el formulario muestra el Overview
- Finalizar compra muestra el mensaje de confirmación

**Describe — Validaciones adicionales (3 tests):**
- El badge se actualiza al agregar y remover
- El botón alterna entre "Add to cart" y "Remove"
- El cambio del botón es independiente entre productos distintos

### Selectores

Se usa `page.getByTestId(...)` apuntando al atributo `data-test` que expone SauceDemo. Configurado en el project `e2e` con `testIdAttribute: 'data-test'`. Es más estable que selectores por clase CSS, porque sobrevive a refactors de estilos.

---

## Módulo API — Petstore Mascotas

Archivo: `tests/api/petstore.spec.ts`

Cubre los cuatro casos de la consigna:

1. **POST /pet** — añadir una mascota
2. **GET /pet/{id}** — consultar la mascota recién creada
3. **PUT /pet** — actualizar nombre y status a `"sold"`
4. **GET /pet/findByStatus?status=sold** — buscar por estatus

Más dos casos negativos:

- GET de un ID inexistente debe retornar 404
- POST con body vacío debe retornar 4xx/5xx

### Data dinámica con Faker

El ID, nombre y categoría de la mascota se generan con `@faker-js/faker` por corrida, así no hay colisiones entre ejecuciones ni dependencia de datos hardcodeados. El nombre inicial y el nombre actualizado se exponen como `annotations` en el reporte para poder validar manualmente en Swagger UI.

### Reintentos por consistencia eventual

La API pública de Petstore tiene latencia entre escritura y lectura. Los helpers `getPetWithRetry`, `postPetWithRetry` y `putPetWithRetry` reintentan hasta 5 veces con espera de 1-1.5s entre intentos. Validan también que el `Content-Type` sea JSON antes de aceptar la respuesta (el gateway de Petstore a veces devuelve HTML en errores transitorios).

### baseURL y resolución de paths

El `baseURL` termina con `/` (`https://petstore.swagger.io/v2/`) y los paths NO empiezan con `/` (`pet`, `pet/findByStatus`). Esto es por la regla WHATWG de resolución de URLs: si el path empieza con `/`, reemplaza el path completo del baseURL, perdiendo el `/v2/`.

### Orden serial

Los cuatro tests del CRUD están dentro de un `describe.configure({ mode: 'serial' })` para que corran en orden: crear → leer → actualizar → buscar. Si uno falla, los siguientes se saltan.

---

## Reportes

Tras ejecutar, se generan:

- `playwright-report/index.html` — reporte HTML navegable
- `test-results/` — traces, screenshots y videos de los tests que fallaron

Cada test API tiene además attachments con el `payload` enviado, la `response-meta` (status, headers, URL) y el `response-body` parseado. Permite revisar lo que envió y recibió la API sin re-ejecutar nada.

---
