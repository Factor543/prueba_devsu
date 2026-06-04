import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export class Complete extends Locators {
  readonly checkout_complete_url: RegExp;

  constructor(page: Page) {
    super(page);
    this.checkout_complete_url = /.*checkout-complete\.html/;
  }

  async expectLoaded() {
    await expect(
      this.page,
      'La URL no corresponde a /checkout-complete.html'
    ).toHaveURL(this.checkout_complete_url);
  }

  async expectOrderConfirmed() {
    await expect(
      this.Alerts.completeHeader,
      'El header de confirmación de la orden no es visible'
    ).toBeVisible();
    await expect(
      this.Alerts.completeHeader,
      'El header no muestra "Thank you for your order!"'
    ).toHaveText('Thank you for your order!');
    await expect(
      this.Alerts.completeText,
      'El mensaje de despacho no contiene el texto esperado'
    ).toContainText('Your order has been dispatched');
  }
}
