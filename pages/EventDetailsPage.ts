import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

// Single event page: details, ticket quantity and the booking form.
export class EventDetailsPage extends BasePage {
  readonly ticketCount: Locator;
  readonly plusButton: Locator;
  readonly plusButtonExact: Locator;
  readonly total: Locator;
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly confirmBookingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.ticketCount = page.locator("#ticket-count");
    this.plusButton = page.getByRole("button", { name: "+" });
    this.plusButtonExact = page.getByRole("button", { name: "+", exact: true });
    this.total = page.locator("//span[text()='Total']/following-sibling::span");

    this.fullNameInput = page.getByLabel("Full Name");
    this.emailInput = page.getByLabel("Email");
    this.phoneInput = page.getByLabel("Phone Number");
    this.confirmBookingButton = page.getByRole("button", {
      name: "Confirm Booking",
    });
  }

  eventHeading(name: string): Locator {
    return this.page.getByRole("heading", { name });
  }

  priceParagraph(text: string): Locator {
    return this.page.locator("p").filter({ hasText: text });
  }

  async fillCustomerDetails(
    fullName: string,
    email: string,
    phone: string,
  ): Promise<void> {
    await this.fullNameInput.fill(fullName);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
  }

  async confirmBooking(): Promise<void> {
    await this.confirmBookingButton.click();
  }
}
