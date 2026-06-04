import { Locator, Page, expect } from '@playwright/test';

export default class Buttons {
  readonly login: Locator;
  readonly cartLink: Locator;
  readonly checkout: Locator;
  readonly continue: Locator;
  readonly finish: Locator;

  constructor(private page: Page) {
    this.login = this.page.getByTestId('login-button');
    this.cartLink = this.page.getByTestId('shopping-cart-link');
    this.checkout = this.page.getByTestId('checkout');
    this.continue = this.page.getByTestId('continue');
    this.finish = this.page.getByTestId('finish');
  }

  async addToCart(productSlug: string) {
    const button = this.page.getByTestId(`add-to-cart-${productSlug}`);
    await expect(
      button,
      `El botón "Add to cart" para el producto "${productSlug}" no es visible`
    ).toBeVisible();
    await button.click();
  }

  async removeFromCart(productSlug: string) {
    const button = this.page.getByTestId(`remove-${productSlug}`);
    await expect(
      button,
      `El botón "Remove" para el producto "${productSlug}" no es visible`
    ).toBeVisible();
    await button.click();
  }

  async expectAddToCartLabel(productSlug: string) {
    const button = this.page.getByTestId(`add-to-cart-${productSlug}`);
    await expect(
      button,
      `El botón con data-test="add-to-cart-${productSlug}" no es visible (se esperaba estado "Add to cart")`
    ).toBeVisible();
    await expect(
      button,
      `El botón para "${productSlug}" no muestra el texto "Add to cart"`
    ).toHaveText('Add to cart');
  }

  async expectRemoveLabel(productSlug: string) {
    const button = this.page.getByTestId(`remove-${productSlug}`);
    await expect(
      button,
      `El botón con data-test="remove-${productSlug}" no es visible (se esperaba estado "Remove")`
    ).toBeVisible();
    await expect(
      button,
      `El botón para "${productSlug}" no muestra el texto "Remove"`
    ).toHaveText('Remove');
  }
}
