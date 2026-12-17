import { test, expect, Locator, request } from "@playwright/test";
import { EventHubApi } from "../api/EventHubApi";
import { LoginPage } from "../pages/LoginPage";
import { HomePage } from "../pages/HomePage";
import { EventsPage } from "../pages/EventsPage";
import { EventDetailsPage } from "../pages/EventDetailsPage";
import { BookingConfirmationPage } from "../pages/BookingConfirmationPage";
import { MyBookingsPage } from "../pages/MyBookingsPage";
import { BookingDetailsPage } from "../pages/BookingDetailsPage";
import { NavBar } from "../pages/components/NavBar";
import { API_URL, validUser } from "../test-data/testData";
import { BookingSummary } from "../test-data/types";

const createdRefs: string[] = [];

test.afterEach(async () => {
  if (createdRefs.length === 0) return;
  const api = await request.newContext();
  const eventHubApi = new EventHubApi(api, API_URL);
  const login = await eventHubApi.login(validUser);
  eventHubApi.setToken((await login.json()).token);
  for (const ref of createdRefs.splice(0)) {
    await eventHubApi.deleteBookingByRef(ref);
  }
  await api.dispose();
});

test("Multi Booking History and Data Reconciliation", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);
  const eventsPage = new EventsPage(page);
  const eventDetailsPage = new EventDetailsPage(page);
  const confirmationPage = new BookingConfirmationPage(page);
  const myBookingsPage = new MyBookingsPage(page);
  const bookingDetailsPage = new BookingDetailsPage(page);
  const navBar = new NavBar(page);

  await loginPage.goto();
  await loginPage.login(validUser.email, validUser.password);
  await homePage.browseEvents();

  // First booking: World Tech Summit, 1 ticket
  await eventsPage.searchAndFilter("World", "Conference", "Hyderabad");
  const targetCard = eventsPage.getEventCard("World Tech Summit");
  await expect(targetCard).toHaveCount(1);
  await eventsPage.bookNowLink(targetCard).click();
  await expect(page).toHaveURL(/\/events\/\d+/);
  await eventDetailsPage.fillCustomerDetails(
    "Test Customer",
    "eventstest123@gmail.com",
    "+91 9876543210",
  );
  const firstBookingEmail = await eventDetailsPage.emailInput.inputValue();
  await eventDetailsPage.confirmBooking();
  await expect(confirmationPage.bookingRef).toBeVisible();
  const firstBooking =
    await confirmationPage.getBookingSummary(firstBookingEmail);
  expect(firstBooking.eventTitle).toBe("World Tech Summit");
  expect(firstBooking.bookingRef).not.toBe("");
  createdRefs.push(firstBooking.bookingRef);
  expect(firstBooking.ticketCount).toBe("1");

  // Second booking: Dilli Diwali Mela, 2 tickets
  await eventsPage.goto();
  await eventsPage.searchAndFilter("Dilli", "Festival", "Delhi");
  const dilliCard = eventsPage.getEventCard("Dilli Diwali Mela");
  await expect(dilliCard).toHaveCount(1);
  await eventsPage.bookNowLink(dilliCard).click();
  await expect(page).toHaveURL(/\/events\/\d+/);
  await eventDetailsPage.plusButton.click();
  await expect(eventDetailsPage.ticketCount).toHaveText("2");
  await eventDetailsPage.fillCustomerDetails(
    "Test Customer",
    "eventstest123@gmail.com",
    "+91 9876543210",
  );
  const secondBookingEmail = await eventDetailsPage.emailInput.inputValue();
  await eventDetailsPage.confirmBooking();
  await expect(confirmationPage.bookingRef).toBeVisible();
  const secondBooking =
    await confirmationPage.getBookingSummary(secondBookingEmail);
  createdRefs.push(secondBooking.bookingRef);
  expect(secondBooking.bookingRef).not.toBe(firstBooking.bookingRef);
  expect(secondBooking.eventTitle).not.toBe(firstBooking.eventTitle);
  expect(secondBooking.ticketCount).toBe("2");

  // Booking history
  await navBar.goToBookings();
  await expect(myBookingsPage.heading).toBeVisible();
  const bookings: { payload: BookingSummary; card: Locator }[] = [
    {
      payload: firstBooking,
      card: myBookingsPage.getBookingCard(firstBooking.bookingRef),
    },
    {
      payload: secondBooking,
      card: myBookingsPage.getBookingCard(secondBooking.bookingRef),
    },
  ];

  for (const { payload, card } of bookings) {
    await expect(card).toHaveCount(1);
    await expect(card).toBeVisible();
    await expect(myBookingsPage.confirmedStatus(card)).toBeVisible();

    await expect(card).toContainText(payload.eventTitle);
    await expect(card).toContainText(payload.ticketCount ?? "");
    await expect(card).toContainText(payload.totalText ?? "");
  }

  // First booking details
  await myBookingsPage.viewDetailsButton(bookings[0].card).click();
  await expect(
    bookingDetailsPage.bookingRefInNav(firstBooking.bookingRef),
  ).toBeVisible();

  await expect(bookingDetailsPage.title).toHaveText(firstBooking.eventTitle);
  await expect(bookingDetailsPage.rowValue("Email")).toHaveText(
    firstBooking.customerEmail,
  );

  await expect(bookingDetailsPage.rowValue("Tickets")).toHaveText(
    firstBooking.ticketCount ?? "",
  );
  await expect(bookingDetailsPage.rowValue("Total Paid")).toHaveText(
    firstBooking.totalText ?? "",
  );

  await expect(bookingDetailsPage.rowValue("Booking ID")).toHaveText(/^#\d+$/);

  // Second booking details
  await navBar.goToBookings();
  const secondCard = myBookingsPage.getBookingCard(secondBooking.bookingRef);
  await expect(secondCard).toHaveCount(1);
  await myBookingsPage.viewDetailsLink(secondCard).click();
  // Make sure we actually left the list page before checking the details heading.
  await expect(page).toHaveURL(/\/bookings\/\d+/);

  await expect(bookingDetailsPage.headingLevel1).toHaveText(
    secondBooking.eventTitle,
  );
  await expect(bookingDetailsPage.rowValue("Tickets")).toHaveText("2");
  await expect(bookingDetailsPage.rowValue("Total Paid")).toHaveText(
    secondBooking.totalText ?? "",
  );

  await expect(bookingDetailsPage.body).not.toContainText(
    firstBooking.bookingRef,
  );
});
