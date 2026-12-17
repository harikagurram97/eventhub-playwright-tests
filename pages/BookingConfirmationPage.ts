import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { BookingSummary } from "../test-data/types";

export class BookingConfirmationPage extends BasePage {
  readonly bookingRef: Locator;
  readonly eventTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.bookingRef = page.locator(".booking-ref");
    this.eventTitle = page.getByRole("heading").first();
  }

  detail(label: string): Locator {
    return this.page.locator(
      `div:has(> span:text-is("${label}")) > span.font-medium`,
    );
  }

  // Reads the confirmation details into an object.
  async getBookingSummary(email: string): Promise<BookingSummary> {
    const bookingRef = await this.bookingRef.innerText();
    const eventTitle = await this.eventTitle.innerText();

    return {
      eventTitle,
      bookingRef,
      ticketCount: await this.detail("Tickets").textContent(),
      totalText: await this.detail("Total").textContent(),
      customerEmail: email,
    };
  }
}
