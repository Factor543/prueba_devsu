import { Locator, Page } from '@playwright/test';

export default class Fields {
  readonly username: Locator;
  readonly password: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;

  constructor(private page: Page) {
    this.username = this.page.getByTestId('username');
    this.password = this.page.getByTestId('password');
    this.firstName = this.page.getByTestId('firstName');
    this.lastName = this.page.getByTestId('lastName');
    this.postalCode = this.page.getByTestId('postalCode');
  }
}
