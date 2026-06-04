import { Page, expect } from '@playwright/test';
import Locators from '../selectors';

export class Inventory extends Locators {
  readonly inventory_url: RegExp;

  constructor(page: Page) {
    super(page);
    this.inventory_url = /.*inventory\.html/;
  }

  async addProductToCart(productSlug: string) {
    await this.Buttons.addToCart(productSlug);
  }

  async removeProductFromCart(productSlug: string) {
    await this.Buttons.removeFromCart(productSlug);
  }

  async openCart() {
    await expect(
      this.Buttons.cartLink,
      'El ícono del carrito no está disponible para hacer click'
    ).toBeVisible();
    await this.Buttons.cartLink.click();
  }

  async expectLoaded() {
    await expect(
      this.page,
      'La URL no corresponde a /inventory.html'
    ).toHaveURL(this.inventory_url);
    await expect(
      this.Containers.title,
      'El título "Products" no se muestra en la página de inventario'
    ).toHaveText('Products');
  }

  async expectCartBadge(count: string) {
    await expect(
      this.Containers.cartBadge,
      `El badge del carrito no marca "${count}"`
    ).toHaveText(count);
  }

  async expectAddToCartLabel(productSlug: string) {
    await this.Buttons.expectAddToCartLabel(productSlug);
  }

  async expectRemoveLabel(productSlug: string) {
    await this.Buttons.expectRemoveLabel(productSlug);
  }
}
