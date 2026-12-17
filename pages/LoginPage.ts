import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly emailPlaceholderInput: Locator;
  readonly signInText: Locator;
  readonly signInButton: Locator;
  readonly emailById: Locator;
  readonly passwordById: Locator;
  readonly loginButtonById: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { name: "Sign in to EventHub" });
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.emailPlaceholderInput = page.getByPlaceholder("you@email.com");
    this.signInText = page.getByText("Sign In", { exact: true });
    this.signInButton = page.getByRole("button", { name: "Sign In" });

    this.emailById = page.locator("#email");
    this.passwordById = page.locator("#password");
    this.loginButtonById = page.locator("#login-btn");
  }

  override async goto(url: string = "/login"): Promise<void> {
    await super.goto(url);
  }

  async enterEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInText.click();
    await this.page.waitForURL((url) => !url.pathname.includes("/login"));
  }

  async loginUsingIds(email: string, password: string): Promise<void> {
    await this.emailById.fill(email);
    await this.passwordById.fill(password);
    await this.loginButtonById.click();
  }
}
