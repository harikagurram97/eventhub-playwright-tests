import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class EventsPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly citySelect: Locator;
  readonly eventCards: Locator;
  readonly cardTitles: Locator;
  readonly clearFiltersButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { name: "Upcoming Events" });
    this.searchInput = page.getByPlaceholder("Search events, venues…");
    // Role-based: the old ".w-full" CSS class locators broke whenever layout classes changed.
    this.categorySelect = page.getByRole("combobox").nth(0);
    this.citySelect = page.getByRole("combobox").nth(1);
    this.eventCards = page.getByTestId("event-card");
    this.cardTitles = this.eventCards.locator("h3");
    this.clearFiltersButton = page.getByRole("button", {
      name: "Clear filters",
    });
  }

  override async goto(): Promise<void> {
    await super.goto("/events");
  }

  async searchAndFilter(
    searchText: string,
    category: string,
    city: string,
  ): Promise<void> {
    // Typing in search sends a new /api/events?search=... request and the card
    // list re-renders when it returns (category and city are filtered in the
    // browser). Wait for that response, otherwise the test can click or count
    // cards from a list that is about to be replaced.
    const searchResponse = this.page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.pathname.endsWith("/api/events") &&
        url.searchParams.get("search") === searchText
      );
    });
    await this.searchInput.fill(searchText);
    await searchResponse;
    await this.categorySelect.selectOption(category);
    await this.citySelect.selectOption(city);
  }

  async clearFilters(): Promise<void> {
    await this.clearFiltersButton.click();
  }

  getEventCard(title: string): Locator {
    return this.eventCards.filter({ hasText: title });
  }

  // Elements inside a single event card
  cardTitle(card: Locator): Locator {
    return card.locator("h3");
  }

  cardPrice(card: Locator): Locator {
    return card.locator("p");
  }

  cardSeats(card: Locator): Locator {
    return card.locator("span").last();
  }

  bookNowButton(card: Locator): Locator {
    return card.getByTestId("book-now-btn");
  }

  bookNowLink(card: Locator): Locator {
    return card.getByRole("link", { name: "Book Now" });
  }
}
