import { Page } from '@playwright/test';
import Buttons from './Buttons';
import Fields from './Fields';
import Alerts from './Alerts';
import Containers from './Containers';

export default class Locators {
  readonly Buttons: Buttons;
  readonly Fields: Fields;
  readonly Alerts: Alerts;
  readonly Containers: Containers;

  constructor(public page: Page) {
    this.Buttons = new Buttons(page);
    this.Fields = new Fields(page);
    this.Alerts = new Alerts(page);
    this.Containers = new Containers(page);
  }
}
