import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { HomePage } from "../pages/HomePage";
import { EventsPage } from "../pages/EventsPage";
import { EventDetailsPage } from "../pages/EventDetailsPage";
import { validUser } from "../test-data/testData";

test("Events List Locators and Text Assertions", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);
  const eventsPage = new EventsPage(page);
  const eventDetailsPage = new EventDetailsPage(page);

  await loginPage.goto();
  await loginPage.login(validUser.email, validUser.password);
  await homePage.browseEvents();
  await expect(eventsPage.heading).toBeVisible();

  await eventsPage.searchAndFilter("World", "Conference", "Hyderabad");
  const eventCards = eventsPage.eventCards;
  const targetCard = eventsPage.getEventCard("World Tech Summit");
  await expect(targetCard).toHaveCount(1);
  await expect(eventCards).not.toHaveCount(0);
  const eventTitle = await eventsPage.cardTitle(targetCard).innerText();
  expect(eventTitle).toBe("World Tech Summit");
  const price = await eventsPage.cardPrice(targetCard).innerText();
  expect(price).toContain("$");
  const seats = (await eventsPage.cardSeats(targetCard).innerText()).split(" ");
  expect(parseInt(seats[0], 10)).toBeGreaterThan(1);
  await eventsPage.bookNowButton(targetCard).click();
  await expect(page).toHaveURL(/\/events/);
  await expect(eventDetailsPage.eventHeading("World Tech Summit")).toHaveText(
    eventTitle,
  );

  await expect(eventDetailsPage.priceParagraph("$1,500")).toHaveText(price);
  await eventDetailsPage.goBack();
  await expect(eventsPage.heading).toBeVisible();
  await eventsPage.clearFilters();
  await expect(eventCards.nth(2)).toBeVisible();
  const cardTitles = await eventsPage.cardTitles.allInnerTexts();
  for (const title of cardTitles) {
    expect(title.trim()).not.toBe("");
  }
  expect(cardTitles[0].trim()).not.toBe(
    cardTitles[cardTitles.length - 1].trim(),
  );
});
