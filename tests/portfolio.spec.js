const { expect, test } = require("@playwright/test");

const portfolioUrl = process.env.PORTFOLIO_URL || "https://margitviigi.github.io/portfolio/";
const expectedTitle = "Margit Viigi - portfolio";
const expectedSkills = ["React", "JavaScript", "Cypress", "Docker", "WordPress"];

async function openHomePage(page, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    await page.goto(portfolioUrl, { waitUntil: "load" });

    const title = await page.title();
    if (!/Site not found|404|GitHub Pages/i.test(title)) {
      await expect(page).toHaveTitle(expectedTitle);
      await expect(page.getByText("WELCOME")).toBeVisible();
      return;
    }

    if (attempt < retries) {
      await page.waitForTimeout(2000);
    }
  }

    await expect(page).toHaveTitle(expectedTitle);
  await expect(page.getByText("WELCOME")).toBeVisible();
}

async function ensureNavClickable(page) {
  const menu = page.locator(".mobile-menu");

  if (await menu.count() > 0) {
    await menu.evaluate((el) => {
      el.style.pointerEvents = "none";
      el.style.visibility = "hidden";
    });
  }
}

test.describe("Margit Viigi portfolio", () => {
  test("visitor sees the landing page and opens the projects page", async ({ page }) => {
    await openHomePage(page);
    await ensureNavClickable(page);

    await expect(page.getByText("Explore my work as a full-stack developer to-be.")).toBeVisible();
    await page.getByRole("link", { name: "Discover my projects" }).click();

    await expect(page.getByRole("heading", { name: "My Projects" })).toBeVisible();
    const projectCards = page.locator(".project-card");
    await expect(projectCards).toHaveCount(8);
    await expect(projectCards.filter({ has: page.locator("img.project-image") })).toHaveCount(8);
  });

  test("visitor navigates to About Me and sees skills", async ({ page }) => {
    await openHomePage(page);
    await ensureNavClickable(page);

    await page.locator(".desktop-nav").getByRole("link", { name: "About Me" }).click();

    await expect(page.getByRole("heading", { name: "About Me" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "My Skills" })).toBeVisible();

    for (const skill of expectedSkills) {
      await expect(page.getByText(skill, { exact: true })).toBeVisible();
    }
  });

  test("visitor opens Contact and checks contact resources", async ({ page }) => {
    await openHomePage(page);
    await ensureNavClickable(page);

    await page.locator(".desktop-nav").getByRole("link", { name: "Contact" }).click();

    await expect(page.getByRole("heading", { name: "Contact Me" })).toBeVisible();
    await expect(page.getByText("Email: margit.viigi@voco.ee")).toBeVisible();
    await expect(page.getByText("Phone: +372 5831 6752")).toBeVisible();

    await expect(page.locator(".footer a[href='https://github.com/margitviigi']")).toBeVisible();
    await expect(page.locator(".footer a.cv-link")).toHaveAttribute("href", /CV_Margit_Viigi\.pdf$/);
  });
});
