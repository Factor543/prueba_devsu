import { test, expect } from '../../index';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { faker } from '@faker-js/faker';

type Pet = {
  id: number;
  name: string;
  status: 'available' | 'pending' | 'sold';
  category?: { id: number; name: string };
  photoUrls?: string[];
  tags?: { id: number; name: string }[];
};

// IDs y nombres dinámicos por ejecución para evitar colisiones entre corridas.
const PET_ID = faker.number.int({ min: 1_000_000, max: 9_999_999 });
const PET_NAME_INITIAL = faker.animal.dog();
const PET_NAME_UPDATED = `${PET_NAME_INITIAL} ${faker.person.lastName()}`;
const PET_CATEGORY = faker.helpers.arrayElement(['Perros', 'Gatos', 'Aves', 'Conejos']);
const PET_TAG = faker.word.adjective();

const PET_NEW: Pet = {
  id: PET_ID,
  name: PET_NAME_INITIAL,
  status: 'available',
  category: { id: faker.number.int({ min: 1, max: 100 }), name: PET_CATEGORY },
  photoUrls: [faker.image.url()],
  tags: [{ id: faker.number.int({ min: 1, max: 100 }), name: PET_TAG }],
};

const PET_UPDATED: Pet = {
  ...PET_NEW,
  name: PET_NAME_UPDATED,
  status: 'sold',
};

async function attachJson(name: string, data: unknown) {
  await test.info().attach(name, {
    body: JSON.stringify(data, null, 2),
    contentType: 'application/json',
  });
}

async function attachResponseMeta(response: APIResponse) {
  await test.info().attach('response-meta', {
    body: JSON.stringify(
      {
        status: response.status(),
        statusText: response.statusText(),
        url: response.url(),
        headers: response.headers(),
      },
      null,
      2
    ),
    contentType: 'application/json',
  });
}

async function getPetWithRetry(
  request: APIRequestContext,
  id: number,
  attempts = 5
): Promise<APIResponse> {
  let lastResponse: APIResponse | undefined;
  for (let i = 0; i < attempts; i++) {
    lastResponse = await request.get(`pet/${id}`);
    if (lastResponse.ok()) return lastResponse;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return lastResponse as APIResponse;
}

async function isJsonResponse(response: APIResponse): Promise<boolean> {
  const contentType = response.headers()['content-type'] ?? '';
  return contentType.toLowerCase().includes('application/json');
}

async function postPetWithRetry(
  request: APIRequestContext,
  payload: Pet,
  attempts = 5
): Promise<APIResponse> {
  let lastResponse: APIResponse | undefined;
  for (let i = 0; i < attempts; i++) {
    lastResponse = await request.post('pet', { data: payload });
    if (lastResponse.ok() && (await isJsonResponse(lastResponse))) {
      return lastResponse;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return lastResponse as APIResponse;
}

async function putPetWithRetry(
  request: APIRequestContext,
  payload: Pet,
  attempts = 5
): Promise<APIResponse> {
  let lastResponse: APIResponse | undefined;
  for (let i = 0; i < attempts; i++) {
    lastResponse = await request.put('pet', { data: payload });
    if (lastResponse.ok() && (await isJsonResponse(lastResponse))) {
      return lastResponse;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return lastResponse as APIResponse;
}

test.describe('Petstore API — CRUD de Mascotas', () => {
  test.describe.configure({ mode: 'serial' });

  test('POST /pet — Añadir una mascota a la tienda', async ({ request }) => {
    let response: APIResponse;
    let body: Pet;

    test.info().annotations.push({
      type: 'PET_ID',
      description: String(PET_ID),
    });
    test.info().annotations.push({
      type: 'PET_NAME',
      description: PET_NAME_INITIAL,
    });
    test.info().annotations.push({
      type: 'PET_CATEGORY',
      description: PET_CATEGORY,
    });

    await test.step('Adjuntar payload de la solicitud', async () => {
      await attachJson('request-payload', PET_NEW);
    });

    await test.step('Enviar POST /pet con los datos de la mascota (con reintentos)', async () => {
      response = await postPetWithRetry(request, PET_NEW);
      await attachResponseMeta(response);
      body = await response.json();
      await attachJson('response-body', body);
    });

    await test.step('Validar status code y estructura de la respuesta', async () => {
      expect(
        response.status(),
        'El status code del POST /pet no es 200'
      ).toBe(200);

      expect(
        body.id,
        'El ID de la mascota en la respuesta no coincide con el enviado'
      ).toBe(PET_ID);
      expect(
        body.name,
        'El nombre de la mascota en la respuesta no coincide con el enviado'
      ).toBe(PET_NEW.name);
      expect(
        body.status,
        'El status inicial de la mascota debería ser "available"'
      ).toBe('available');
      expect(
        body.category?.name,
        `La categoría de la mascota no se persistió correctamente (esperada: "${PET_CATEGORY}")`
      ).toBe(PET_CATEGORY);
    });
  });

  test('GET /pet/{id} — Consultar la mascota por ID', async ({ request }) => {
    let response: APIResponse;
    let body: Pet;

    await test.step(`Consultar GET /pet/${PET_ID} (con reintentos)`, async () => {
      response = await getPetWithRetry(request, PET_ID);
      await attachResponseMeta(response);
      body = await response.json();
      await attachJson('response-body', body);
    });

    await test.step('Validar que la mascota consultada coincide con la creada', async () => {
      expect(
        response.status(),
        `El GET /pet/${PET_ID} no retornó 200 (posible consistencia eventual de Petstore)`
      ).toBe(200);

      expect(
        body.id,
        'El ID de la mascota consultada no coincide con el creado'
      ).toBe(PET_ID);
      expect(
        body.name,
        `El nombre de la mascota consultada no coincide con el creado (esperado: "${PET_NAME_INITIAL}")`
      ).toBe(PET_NAME_INITIAL);
      expect(
        body.status,
        'El status de la mascota consultada debería seguir siendo "available"'
      ).toBe('available');
    });
  });

  test('PUT /pet — Actualizar nombre y status a "sold"', async ({ request }) => {
    let response: APIResponse;
    let body: Pet;

    test.info().annotations.push({
      type: 'PET_NAME (cambio)',
      description: `${PET_NAME_INITIAL} → ${PET_NAME_UPDATED}`,
    });
    test.info().annotations.push({
      type: 'PET_STATUS (cambio)',
      description: 'available → sold',
    });

    await test.step('Adjuntar payload de actualización', async () => {
      await attachJson('request-payload', PET_UPDATED);
    });

    await test.step('Enviar PUT /pet con los datos actualizados (con reintentos)', async () => {
      response = await putPetWithRetry(request, PET_UPDATED);
      await attachResponseMeta(response);
      body = await response.json();
      await attachJson('response-body', body);
    });

    await test.step('Validar respuesta del PUT', async () => {
      expect(
        response.status(),
        'El status code del PUT /pet no es 200'
      ).toBe(200);

      expect(
        body.id,
        'El ID en la respuesta del PUT no coincide con el actualizado'
      ).toBe(PET_ID);
      expect(
        body.name,
        `El nombre en la respuesta del PUT no se actualizó a "${PET_NAME_UPDATED}"`
      ).toBe(PET_NAME_UPDATED);
      expect(
        body.status,
        'El status en la respuesta del PUT no se actualizó a "sold"'
      ).toBe('sold');
    });

    await test.step('Verificar persistencia con GET /pet/{id}', async () => {
      const verify = await getPetWithRetry(request, PET_ID);
      await attachResponseMeta(verify);
      const verifyBody: Pet = await verify.json();
      await attachJson('verify-response-body', verifyBody);

      expect(
        verify.status(),
        'No se pudo verificar la actualización con GET /pet/{id}'
      ).toBe(200);
      expect(
        verifyBody.name,
        `El nombre actualizado "${PET_NAME_UPDATED}" no persistió en la base de datos`
      ).toBe(PET_NAME_UPDATED);
      expect(
        verifyBody.status,
        'El status "sold" no persistió en la base de datos'
      ).toBe('sold');
    });
  });

  test('GET /pet/findByStatus — Consultar mascotas por estatus "sold"', async ({
    request,
  }) => {
    let response: APIResponse;
    let body: Pet[];

    await test.step('Consultar GET /pet/findByStatus?status=sold', async () => {
      response = await request.get('pet/findByStatus', {
        params: { status: 'sold' },
      });
      await attachResponseMeta(response);
      body = await response.json();
      await test.info().attach('response-body-sample', {
        body: JSON.stringify(body.slice(0, 5), null, 2),
        contentType: 'application/json',
      });
    });

    await test.step('Validar que la respuesta es un array de mascotas con status "sold"', async () => {
      expect(
        response.status(),
        'El GET /pet/findByStatus no retornó 200'
      ).toBe(200);

      expect(
        Array.isArray(body),
        'La respuesta de findByStatus no es un array'
      ).toBeTruthy();
      expect(
        body.length,
        'El array de mascotas con status "sold" está vacío'
      ).toBeGreaterThan(0);

      for (const pet of body.slice(0, 20)) {
        expect(
          pet.status,
          `La mascota con id=${pet.id} tiene status "${pet.status}" en lugar de "sold"`
        ).toBe('sold');
      }
    });

    await test.step('Verificar que nuestra mascota actualizada aparece en el listado', async () => {
      const ourPet = body.find((p) => p.id === PET_ID);
      if (ourPet) {
        await attachJson('our-pet-in-list', ourPet);
        expect(
          ourPet.name,
          `Nuestra mascota aparece en el listado pero con nombre incorrecto (esperado: "${PET_NAME_UPDATED}")`
        ).toBe(PET_NAME_UPDATED);
        expect(
          ourPet.status,
          'Nuestra mascota aparece en el listado pero con status incorrecto'
        ).toBe('sold');
      } else {
        test.info().annotations.push({
          type: 'warning',
          description: `La mascota id=${PET_ID} no aparece en el listado de "sold" (consistencia eventual de la API pública)`,
        });
      }
    });
  });
});

test.describe('Petstore API — Validaciones negativas', () => {
  test('GET /pet/{id} con un ID inexistente retorna 404', async ({ request }) => {
    const fakeId = 999999999999;
    let response: APIResponse;

    await test.step(`Consultar GET /pet/${fakeId}`, async () => {
      response = await request.get(`pet/${fakeId}`);
      await attachResponseMeta(response);
    });

    await test.step('Validar que la API responde con 404', async () => {
      expect(
        response.status(),
        `El GET de un ID inexistente debería retornar 404 (retornó ${response.status()})`
      ).toBe(404);
    });
  });

  test('POST /pet sin body retorna error 4xx/5xx', async ({ request }) => {
    let response: APIResponse;

    await test.step('Enviar POST /pet con body vacío', async () => {
      response = await request.post('pet', { data: '' });
      await attachResponseMeta(response);
    });

    await test.step('Validar que la API responde con un código de error', async () => {
      expect(
        [400, 404, 405, 415, 500],
        `El POST sin body retornó ${response.status()}, se esperaba 400/404/405/415/500`
      ).toContain(response.status());
    });
   });
});
