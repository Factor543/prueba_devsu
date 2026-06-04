import { test as base, expect } from '@playwright/test';
import Locators from './selectors';
import { Login } from './pages/Login';
import { Inventory } from './pages/Inventory';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Overview } from './pages/Overview';
import { Complete } from './pages/Complete';

type MyFixtures = {
  locators: Locators;
  login: Login;
  inventory: Inventory;
  cart: Cart;
  checkout: Checkout;
  overview: Overview;
  complete: Complete;
};

export const test = base.extend<MyFixtures>({
  locators: async ({ page }, use) => {
    const locators = new Locators(page);
    await use(locators);
  },
  login: async ({ page }, use) => {
    const login = new Login(page);
    await use(login);
  },
  inventory: async ({ page }, use) => {
    const inventory = new Inventory(page);
    await use(inventory);
  },
  cart: async ({ page }, use) => {
    const cart = new Cart(page);
    await use(cart);
  },
  checkout: async ({ page }, use) => {
    const checkout = new Checkout(page);
    await use(checkout);
  },
  overview: async ({ page }, use) => {
    const overview = new Overview(page);
    await use(overview);
  },
  complete: async ({ page }, use) => {
    const complete = new Complete(page);
    await use(complete);
  },
});

export { expect };
export type { BuyerInfo } from './pages/Checkout';
