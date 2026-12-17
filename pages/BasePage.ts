import { Locator, Page } from "@playwright/test";

type TextOptions = { exact?: boolean };

// Common actions shared by every page object.
export class BasePage {
  readonly page: Page;
  readonly body: Locator;

  constructor(page: Page) {
    this.page = page;
    this.body = page.locator("body");
  }

  async goto(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  textLocator(text: string | RegExp, options?: TextOptions): Locator {
    return this.page.getByText(text, options);
  }

  async injectAuthToken(token: string): Promise<void> {
    await this.page.addInitScript(
      (t: string) => localStorage.setItem("eventhub_token", t),
      token,
    );
  }
}
