import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
  readonly browseEventsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.browseEventsLink = page.getByRole("link", { name: "Browse Events →" });
  }

  async browseEvents(): Promise<void> {
    await this.browseEventsLink.click();
  }
}
