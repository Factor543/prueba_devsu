============================================================
PRUEBA TÉCNICA DEVSU
Módulos: E2E (SauceDemo) + API (Petstore Mascotas)
Autor: Diego Ñañez
============================================================


CONTENIDO
------------------------------------------------------------
   - tests/e2e/saucedemo.spec.ts   Flujo de compra E2E
   - tests/api/petstore.spec.ts    CRUD de mascotas
   - pages/                        Page Objects (POM)
   - selectors/                    Selectores centralizados
   - index.ts                      Fixtures de Playwright
   - playwright.config.ts          Config con 2 projects
   - package.json                  Dependencias y scripts
   - tsconfig.json                 Config de TypeScript
   - README.md                     Documentación extendida
   - conclusiones.txt              Hallazgos y decisiones


REQUISITOS
------------------------------------------------------------
   - Node.js 18 o superior
   - npm 9 o superior


INSTALACIÓN
------------------------------------------------------------

1. Clonar el repositorio:

      git clone <https://github.com/Factor543/prueba_devsu.git>
      cd prueba_devsu

2. Instalar las dependencias:

      npm install

3. Instalar el navegador Chromium para Playwright:

      npx playwright install chromium


EJECUCIÓN
------------------------------------------------------------

Correr ambos módulos (E2E + API):

      npm test

Solo el módulo E2E (SauceDemo):

      npm run test:e2e

Solo el módulo API (Petstore):

      npm run test:api


REPORTE HTML
------------------------------------------------------------

Tras la ejecución, abrir el reporte navegable con:

      npm run report

   o también:

      npx playwright show-report

El reporte se sirve en http://localhost:9323 e incluye:

   - Detalle paso a paso de cada test
   - Annotations con datos generados (PET_ID, etc.)
   - Attachments JSON en tests de API (payload, response)
   - Traces, screenshots y videos en caso de fallo


CASOS CUBIERTOS - E2E (Opción 2: SauceDemo)
------------------------------------------------------------

Flujo principal (5 tests):
   1. Autenticación con standard_user / secret_sauce
   2. Agregar dos productos al carrito (badge a 2)
   3. Visualizar el carrito con los productos
   4. Completar formulario de checkout
   5. Finalizar la compra hasta "Thank you for your order!"

Validaciones adicionales (3 tests):
   - El badge se actualiza al agregar y remover productos
   - El botón alterna entre "Add to cart" y "Remove"
   - El cambio del botón es independiente entre productos


CASOS CUBIERTOS - API (Opción 2: Petstore Mascotas)
------------------------------------------------------------

CRUD principal (4 tests serializados):
   1. POST /pet - añadir una mascota
   2. GET /pet/{id} - consultar la mascota por ID
   3. PUT /pet - actualizar nombre y status a "sold"
   4. GET /pet/findByStatus?status=sold - buscar por estatus

Validaciones negativas (2 tests):
   - GET de un ID inexistente retorna 404
   - POST con body vacío retorna 4xx/5xx


NOTAS
------------------------------------------------------------

   - Los datos de las mascotas (ID, nombre, categoría) se
     generan dinámicamente con @faker-js/faker en cada
     ejecución, así se evitan colisiones entre corridas.

   - Para validar manualmente la mascota creada en
     Petstore, copiar el PET_ID que aparece en las
     annotations del primer test API y pegarlo en
     Swagger UI:

        https://petstore.swagger.io/

============================================================
FIN
============================================================
