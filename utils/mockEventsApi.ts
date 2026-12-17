import { Page } from "@playwright/test";
import { EventsResponse } from "../test-data/types";

export async function mockEventsApi(
  page: Page,
  mockEventsResponse: EventsResponse,
): Promise<void> {
  await page.route("**/api/events**", async (route) => {
    const url = new URL(route.request().url());

    const idMatch = url.pathname.match(/\/api\/events\/(\d+)$/);
    if (idMatch) {
      const event = mockEventsResponse.data.find(
        (e) => e.id === Number(idMatch[1]),
      );
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: event }),
      });
    }

    const search = (url.searchParams.get("search") || "").toLowerCase().trim();
    const category = url.searchParams.get("category");
    const city = url.searchParams.get("city");

    const filtered = mockEventsResponse.data.filter((e) => {
      const text =
        `${e.title} ${e.category} ${e.city} ${e.venue}`.toLowerCase();
      const searchOk =
        !search || search.split(" ").every((word) => text.includes(word));
      const categoryOk = !category || e.category === category;
      const cityOk = !city || e.city === city;
      return searchOk && categoryOk && cityOk;
    });

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: filtered,
        pagination: {
          page: 1,
          totalPages: 1,
          total: filtered.length,
          limit: 12,
        },
      }),
    });
  });
}
