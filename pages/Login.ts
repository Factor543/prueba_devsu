import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export class Login extends Locators {
  readonly base_url: string;
  readonly inventory_url: string;

  constructor(page: Page) {
    super(page);
    this.base_url = 'https://www.saucedemo.com';
    this.inventory_url = this.base_url + '/inventory.html';
  }

  async goto() {
    await this.page.goto('/');
    await expect(
      this.Buttons.login,
      'El botón de Login no es visible al cargar la página inicial'
    ).toBeVisible();
  }

  async login(credentials: { username: string; password: string }) {
    await expect(
      this.Fields.username,
      'El campo Username no está disponible para escribir'
    ).toBeVisible();
    await this.Fields.username.fill(credentials.username);

    await expect(
      this.Fields.password,
      'El campo Password no está disponible para escribir'
    ).toBeVisible();
    await this.Fields.password.fill(credentials.password);

    await expect(
      this.Buttons.login,
      'El botón Login no está disponible para hacer click'
    ).toBeVisible();
    await this.Buttons.login.click();
  }

  async expectLoginScreen() {
    await expect(this.Buttons.login).toBeVisible();
  }
}
