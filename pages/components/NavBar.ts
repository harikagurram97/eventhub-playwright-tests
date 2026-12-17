import { Locator, Page } from "@playwright/test";

// Header navigation, available on every page after login.
export class NavBar {
  readonly page: Page;
  readonly bookingsLink: Locator;
  readonly bookingsLinkById: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bookingsLink = page.getByTestId("nav-bookings");
    this.bookingsLinkById = page.locator("#nav-bookings");
  }

  async goToBookings(): Promise<void> {
    await this.bookingsLink.click();
  }

  async goToBookingsUsingId(): Promise<void> {
    await this.bookingsLinkById.click();
  }
}
