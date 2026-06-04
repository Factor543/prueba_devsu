import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export class Cart extends Locators {
  readonly cart_url: RegExp;

  constructor(page: Page) {
    super(page);
    this.cart_url = /.*cart\.html/;
  }

  async checkout() {
    await expect(
      this.Buttons.checkout,
      'El botón Checkout no está disponible para hacer click'
    ).toBeVisible();
    await this.Buttons.checkout.click();
  }

  async expectLoaded() {
    await expect(
      this.page,
      'La URL no corresponde a /cart.html'
    ).toHaveURL(this.cart_url);
    await expect(
      this.Containers.title,
      'El título "Your Cart" no se muestra en la página del carrito'
    ).toHaveText('Your Cart');
  }

  async expectItemCount(count: number) {
    await expect(
      this.Containers.cartItems,
      `El carrito no contiene exactamente ${count} productos`
    ).toHaveCount(count);
  }

  async expectItemAt(index: number, name: string) {
    await this.Containers.expectItemNameAt(index, name);
  }
}
