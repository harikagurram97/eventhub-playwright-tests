import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { HomePage } from "../pages/HomePage";
import { EventsPage } from "../pages/EventsPage";
import { EventDetailsPage } from "../pages/EventDetailsPage";
import { validUser } from "../test-data/testData";
import { mockEventsResponse } from "../test-data/mockEvents";
import { mockEventsApi } from "../utils/mockEventsApi";
import { formatPrice } from "../utils/formatPrice";

test("Mocked Events Catalogue Filter Reconciliation", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);
  const eventsPage = new EventsPage(page);
  const eventDetailsPage = new EventDetailsPage(page);

  await mockEventsApi(page, mockEventsResponse);

  await loginPage.goto();
  await loginPage.login(validUser.email, validUser.password);
  await homePage.browseEvents();
  await expect(eventsPage.heading).toBeVisible();
  const eventCards = eventsPage.eventCards;
  await expect(eventCards).toHaveCount(4);

  for (const event of mockEventsResponse.data) {
    const card = eventsPage.getEventCard(event.title);
    await expect(
      card.getByRole("heading", { name: event.title }),
    ).toBeVisible();

    await expect(card.getByText(formatPrice(event.price))).toBeVisible();
    await expect(
      card.getByText(`${event.availableSeats} seats available`),
    ).toBeVisible();

    await expect(card.getByRole("link", { name: event.title })).toHaveAttribute(
      "href",
      `/events/${event.id}`,
    );

    await expect(eventsPage.bookNowButton(card)).toHaveAttribute(
      "href",
      `/events/${event.id}`,
    );
  }
  await expect(eventsPage.textLocator("World Tech Summit")).toHaveCount(0);
  await eventsPage.searchAndFilter(
    "Hyderabad conference",
    "Conference",
    "Hyderabad",
  );

  await expect(eventCards).toHaveCount(1);

  const storedRecord = mockEventsResponse.data.find(
    (e) =>
      e.category === "Conference" &&
      e.city === "Hyderabad" &&
      e.title.toLowerCase().includes("summit"),
  );
  if (!storedRecord) {
    throw new Error("No Hyderabad conference summit found in mock data");
  }

  await eventsPage.bookNowButton(eventCards).click();

  await expect(
    eventDetailsPage.textLocator(formatPrice(storedRecord.price)),
  ).toBeVisible();

  await expect(
    eventDetailsPage.textLocator(`${storedRecord.venue}, ${storedRecord.city}`),
  ).toBeVisible();

  await expect(
    eventDetailsPage.textLocator(
      `${storedRecord.availableSeats} seats available`,
      {
        exact: true,
      },
    ),
  ).toBeVisible();

  await expect(eventDetailsPage.ticketCount).toHaveText("1");

  await expect(eventDetailsPage.total).toHaveText(
    formatPrice(storedRecord.price),
  );

  await eventDetailsPage.plusButtonExact.click();
  await expect(eventDetailsPage.ticketCount).toHaveText("2");

  await expect(eventDetailsPage.total).toHaveText(
    formatPrice(Number(storedRecord.price) * 2),
  );
});
