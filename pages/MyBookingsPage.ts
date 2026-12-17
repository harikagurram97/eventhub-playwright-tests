import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class MyBookingsPage extends BasePage {
  readonly heading: Locator;
  readonly bookingCards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { name: "My Bookings" });
    this.bookingCards = page.getByTestId("booking-card");
  }

  override async goto(url: string = "/bookings"): Promise<void> {
    await super.goto(url);
  }

  getBookingCard(bookingRef: string): Locator {
    return this.bookingCards.filter({ hasText: bookingRef });
  }

  getBookingCardsWithout(text: string): Locator {
    return this.bookingCards.filter({ hasNotText: text });
  }

  // Elements inside a single booking card
  confirmedStatus(card: Locator): Locator {
    return card.getByText("confirmed");
  }

  viewDetailsText(card: Locator): Locator {
    return card.getByText("View Details");
  }

  viewDetailsButton(card: Locator): Locator {
    return card.getByRole("button", { name: "View Details" });
  }

  viewDetailsLink(card: Locator): Locator {
    return card.getByRole("link", { name: /view|details/i });
  }
}
