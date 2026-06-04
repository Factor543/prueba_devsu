import { Locator, Page } from '@playwright/test';

export default class Alerts {
  readonly error: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;

  constructor(private page: Page) {
    this.error = this.page.getByTestId('error');
    this.completeHeader = this.page.getByTestId('complete-header');
    this.completeText = this.page.getByTestId('complete-text');
  }
}
