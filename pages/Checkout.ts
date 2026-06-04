import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export type BuyerInfo = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export class Checkout extends Locators {
  readonly checkout_step_one_url: RegExp;

  constructor(page: Page) {
    super(page);
    this.checkout_step_one_url = /.*checkout-step-one\.html/;
  }

  async fillForm(buyer: BuyerInfo) {
    await expect(
      this.Fields.firstName,
      'El campo First Name no está disponible para escribir'
    ).toBeVisible();
    await this.Fields.firstName.fill(buyer.firstName);

    await expect(
      this.Fields.lastName,
      'El campo Last Name no está disponible para escribir'
    ).toBeVisible();
    await this.Fields.lastName.fill(buyer.lastName);

    await expect(
      this.Fields.postalCode,
      'El campo Postal Code no está disponible para escribir'
    ).toBeVisible();
    await this.Fields.postalCode.fill(buyer.postalCode);
  }

  async continueCheckout() {
    await expect(
      this.Buttons.continue,
      'El botón Continue no está disponible para hacer click'
    ).toBeVisible();
    await this.Buttons.continue.click();
  }

  async expectLoaded() {
    await expect(
      this.page,
      'La URL no corresponde a /checkout-step-one.html'
    ).toHaveURL(this.checkout_step_one_url);
    await expect(
      this.Containers.title,
      'El título "Checkout: Your Information" no se muestra'
    ).toHaveText('Checkout: Your Information');
  }
}
