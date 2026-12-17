import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { BASE_URL } from "../test-data/testData";

test("Login Smoke Test", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await expect(page).toHaveTitle(/^EventHub/);
  await expect(loginPage.emailInput).toBeVisible();
});

test("Fixtures to open Login Page", async ({ page, browser }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.enterEmail("beginner@sample.com");
  await expect(loginPage.emailInput).toHaveValue("beginner@sample.com");

  const isolatedBrowserContext = await browser.newContext();
  const isolatedPage = await isolatedBrowserContext.newPage();
  const isolatedLoginPage = new LoginPage(isolatedPage);

  await isolatedLoginPage.goto(`${BASE_URL}/login`);
  await expect(isolatedLoginPage.heading).toBeVisible();

  await expect(isolatedLoginPage.emailInput).toHaveValue("");
  await isolatedBrowserContext.close();
});
