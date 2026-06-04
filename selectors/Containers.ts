import { Locator, Page, expect } from '@playwright/test';

export default class Containers {
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly cartBadge: Locator;

  constructor(private page: Page) {
    this.title = this.page.getByTestId('title');
    this.cartItems = this.page.getByTestId('inventory-item');
    this.cartBadge = this.page.getByTestId('shopping-cart-badge');
  }

  async expectItemNameAt(index: number, name: string) {
    const item = this.cartItems.nth(index).getByTestId('inventory-item-name');
    await expect(item).toHaveText(name);
  }
}
