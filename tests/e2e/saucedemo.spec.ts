import { test, expect, BuyerInfo } from '../../index';

const CREDENTIALS = {
  username: 'standard_user',
  password: 'secret_sauce',
};

const BUYER: BuyerInfo = {
  firstName: 'Diego',
  lastName: 'Ñañez',
  postalCode: '0000',
};

const PRODUCTS = {
  backpack: { slug: 'sauce-labs-backpack', name: 'Sauce Labs Backpack' },
  bikeLight: { slug: 'sauce-labs-bike-light', name: 'Sauce Labs Bike Light' },
};

test.describe('SauceDemo — Flujo de compra E2E', () => {
  test.beforeEach(async ({ login, inventory }) => {
    await login.goto();
    await login.login(CREDENTIALS);
    await inventory.expectLoaded();
  });

  test('Autenticación con standard_user redirige a Products', async ({ inventory }) => {
    await test.step('Verificar redirección a /inventory.html', async () => {
      await expect(
        inventory.page,
        'La URL no corresponde a la página de inventario tras el login'
      ).toHaveURL(/.*inventory\.html/);
    });

    await test.step('Verificar título "Products" visible', async () => {
      await expect(
        inventory.Containers.title,
        'El título de la página no es visible'
      ).toBeVisible();
      await expect(
        inventory.Containers.title,
        'El título de la página no coincide con "Products"'
      ).toHaveText('Products');
    });

    await test.step('Verificar elementos clave del inventario', async () => {
      await expect(
        inventory.Buttons.cartLink,
        'El ícono del carrito no es visible en el header'
      ).toBeVisible();
      await expect(
        inventory.Containers.cartBadge,
        'El badge del carrito debería estar oculto sin productos agregados'
      ).toBeHidden();
    });
  });

  test('Agregar dos productos al carrito actualiza el badge a 2', async ({ inventory }) => {
    await test.step(`Agregar producto "${PRODUCTS.backpack.name}"`, async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge del carrito no marca "1" tras agregar el primer producto'
      ).toHaveText('1');
    });

    await test.step(`Agregar producto "${PRODUCTS.bikeLight.name}"`, async () => {
      await inventory.addProductToCart(PRODUCTS.bikeLight.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge del carrito no marca "2" tras agregar el segundo producto'
      ).toHaveText('2');
    });
  });

  test('Visualizar el carrito muestra los dos productos agregados', async ({inventory,cart,}) => {
    await test.step('Preparar carrito con dos productos', async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
      await inventory.addProductToCart(PRODUCTS.bikeLight.slug);
    });

    await test.step('Abrir el carrito y validar carga de la vista', async () => {
      await inventory.openCart();
      await cart.expectLoaded();
      await expect(
        cart.page,
        'La URL no corresponde a la página del carrito'
      ).toHaveURL(/.*cart\.html/);
      await expect(
        cart.Containers.title,
        'El título del carrito no coincide con "Your Cart"'
      ).toHaveText('Your Cart');
    });

    await test.step('Validar productos listados en el carrito', async () => {
      await cart.expectItemCount(2);
      await cart.expectItemAt(0, PRODUCTS.backpack.name);
      await cart.expectItemAt(1, PRODUCTS.bikeLight.name);
    });

    await test.step('Validar disponibilidad del botón Checkout', async () => {
      await expect(
        cart.Buttons.checkout,
        'El botón Checkout no es visible en la vista del carrito'
      ).toBeVisible();
    });
  });

  test('Completar el formulario de Checkout muestra el Overview', async ({inventory,cart,checkout,overview,}) => {
    await test.step('Preparar carrito y abrir Checkout', async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
      await inventory.addProductToCart(PRODUCTS.bikeLight.slug);
      await inventory.openCart();
      await cart.checkout();
    });

    await test.step('Validar carga del Checkout (Step One)', async () => {
      await checkout.expectLoaded();
      await expect(
        checkout.page,
        'La URL no corresponde a checkout-step-one'
      ).toHaveURL(/.*checkout-step-one\.html/);
      await expect(
        checkout.Containers.title,
        'El título no coincide con "Checkout: Your Information"'
      ).toHaveText('Checkout: Your Information');
    });

    await test.step('Llenar el formulario con datos del comprador', async () => {
      await checkout.fillForm(BUYER);
      await expect(
        checkout.Fields.firstName,
        'El valor del campo First Name no se cargó correctamente'
      ).toHaveValue(BUYER.firstName);
      await expect(
        checkout.Fields.lastName,
        'El valor del campo Last Name no se cargó correctamente'
      ).toHaveValue(BUYER.lastName);
      await expect(
        checkout.Fields.postalCode,
        'El valor del campo Postal Code no se cargó correctamente'
      ).toHaveValue(BUYER.postalCode);
    });

    await test.step('Continuar al Overview y validar resumen del pedido', async () => {
      await checkout.continueCheckout();
      await overview.expectLoaded();
      await expect(
        overview.page,
        'La URL no corresponde a checkout-step-two'
      ).toHaveURL(/.*checkout-step-two\.html/);
      await expect(
        overview.Containers.title,
        'El título no coincide con "Checkout: Overview"'
      ).toHaveText('Checkout: Overview');
      await overview.expectItemCount(2);
      await expect(
        overview.Buttons.finish,
        'El botón Finish no es visible en el Overview'
      ).toBeVisible();
    });
  });

  test('Finalizar compra muestra "Thank you for your order!"', async ({
    inventory,
    cart,
    checkout,
    overview,
    complete,
  }) => {
    await test.step('Preparar carrito y completar formulario hasta el Overview', async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
      await inventory.addProductToCart(PRODUCTS.bikeLight.slug);
      await inventory.openCart();
      await cart.checkout();
      await checkout.fillForm(BUYER);
      await checkout.continueCheckout();
    });

    await test.step('Finalizar la compra', async () => {
      await overview.finish();
      await complete.expectLoaded();
      await expect(
        complete.page,
        'La URL no corresponde a checkout-complete'
      ).toHaveURL(/.*checkout-complete\.html/);
    });

    await test.step('Validar mensaje de confirmación del pedido', async () => {
      await expect(
        complete.Containers.title,
        'El título no coincide con "Checkout: Complete!"'
      ).toHaveText('Checkout: Complete!');
      await expect(
        complete.Alerts.completeHeader,
        'El header de confirmación no es visible'
      ).toBeVisible();
      await expect(
        complete.Alerts.completeHeader,
        'El header de confirmación no muestra "Thank you for your order!"'
      ).toHaveText('Thank you for your order!');
      await expect(
        complete.Alerts.completeText,
        'El mensaje de despacho no contiene el texto esperado'
      ).toContainText('Your order has been dispatched');
    });
  });
});

test.describe('SauceDemo — Validaciones adicionales', () => {
  test.beforeEach(async ({ login, inventory }) => {
    await login.goto();
    await login.login(CREDENTIALS);
    await inventory.expectLoaded();
  });

  test('El badge del carrito se actualiza al agregar y remover productos', async ({inventory,}) => {
    await test.step('Validar estado inicial del badge (oculto)', async () => {
      await expect(
        inventory.Containers.cartBadge,
        'El badge debería estar oculto sin productos en el carrito'
      ).toBeHidden();
    });

    await test.step('Agregar productos e incrementar el badge', async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge no marca "1" tras agregar el primer producto'
      ).toHaveText('1');

      await inventory.addProductToCart(PRODUCTS.bikeLight.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge no marca "2" tras agregar el segundo producto'
      ).toHaveText('2');
    });

    await test.step('Remover productos y decrementar el badge', async () => {
      await inventory.removeProductFromCart(PRODUCTS.backpack.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge no marca "1" tras remover un producto'
      ).toHaveText('1');

      await inventory.removeProductFromCart(PRODUCTS.bikeLight.slug);
      await expect(
        inventory.Containers.cartBadge,
        'El badge debería estar oculto tras vaciar el carrito'
      ).toBeHidden();
    });
  });

  test('El botón del producto alterna entre "Add to cart" y "Remove"', async ({
    inventory,
  }) => {
    await test.step(`Estado inicial: el botón muestra "Add to cart" para "${PRODUCTS.backpack.name}"`, async () => {
      await inventory.expectAddToCartLabel(PRODUCTS.backpack.slug);
    });

    await test.step('Agregar el producto al carrito', async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
    });

    await test.step('Tras agregar: el botón cambia a "Remove"', async () => {
      await inventory.expectRemoveLabel(PRODUCTS.backpack.slug);
    });

    await test.step('Remover el producto del carrito', async () => {
      await inventory.removeProductFromCart(PRODUCTS.backpack.slug);
    });

    await test.step('Tras remover: el botón vuelve a mostrar "Add to cart"', async () => {
      await inventory.expectAddToCartLabel(PRODUCTS.backpack.slug);
    });
  });

  test('El cambio del botón es independiente entre productos distintos', async ({
    inventory,
  }) => {
    await test.step('Ambos productos muestran "Add to cart" inicialmente', async () => {
      await inventory.expectAddToCartLabel(PRODUCTS.backpack.slug);
      await inventory.expectAddToCartLabel(PRODUCTS.bikeLight.slug);
    });

    await test.step(`Agregar solo "${PRODUCTS.backpack.name}" al carrito`, async () => {
      await inventory.addProductToCart(PRODUCTS.backpack.slug);
    });

    await test.step('Backpack muestra "Remove" pero Bike Light sigue mostrando "Add to cart"', async () => {
      await inventory.expectRemoveLabel(PRODUCTS.backpack.slug);
      await inventory.expectAddToCartLabel(PRODUCTS.bikeLight.slug);
    });
  });
});
