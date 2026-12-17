import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class BookingDetailsPage extends BasePage {
  readonly nav: Locator;
  readonly mainNav: Locator;
  readonly title: Locator;
  readonly mainTitle: Locator;
  readonly headingLevel1: Locator;
  readonly main: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = page.locator("nav");
    this.mainNav = page.locator("main nav");
    this.title = page.locator("h1");
    this.mainTitle = page.locator("main h1");
    this.headingLevel1 = page.getByRole("heading", { level: 1 });
    this.main = page.locator("main");
  }

  bookingRefInNav(bookingRef: string): Locator {
    return this.nav.getByText(bookingRef, { exact: true });
  }

  rowValue(label: string): Locator {
    return this.page
      .locator(`div:has(> span:text-is("${label}")) > span`)
      .last();
  }

  valueNextToLabel(label: string): Locator {
    return this.page.getByText(label, { exact: true }).locator("+ span");
  }
}
