import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export class Overview extends Locators {
  readonly checkout_step_two_url: RegExp;

  constructor(page: Page) {
    super(page);
    this.checkout_step_two_url = /.*checkout-step-two\.html/;
  }

  async finish() {
    await expect(
      this.Buttons.finish,
      'El botón Finish no está disponible para hacer click'
    ).toBeVisible();
    await this.Buttons.finish.click();
  }

  async expectLoaded() {
    await expect(
      this.page,
      'La URL no corresponde a /checkout-step-two.html'
    ).toHaveURL(this.checkout_step_two_url);
    await expect(
      this.Containers.title,
      'El título "Checkout: Overview" no se muestra'
    ).toHaveText('Checkout: Overview');
  }

  async expectItemCount(count: number) {
    await expect(
      this.Containers.cartItems,
      `El Overview no muestra exactamente ${count} productos`
    ).toHaveCount(count);
  }
}
