import { chromium, Browser, Page, BrowserContext } from "playwright";
import type { ScrapedFollower } from "@shared/schema";

interface ScrapeProgress {
  status: "authenticating" | "scraping" | "completed" | "failed";
  progress: number;
  totalFollowers: number;
  scrapedCount: number;
  followers: ScrapedFollower[];
  error?: string;
}

type ProgressCallback = (progress: ScrapeProgress) => void;

let browser: Browser | null = null;
let context: BrowserContext | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080',
      ],
    });
  }
  return browser;
}

async function getContext(): Promise<BrowserContext> {
  if (!context) {
    const browserInstance = await getBrowser();
    context = await browserInstance.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
    });
  }
  return context;
}

function generateFollowerId(): string {
  return `follower_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function parseName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }
  const firstName = parts[0];
  const lastName = parts.slice(1).join(" ");
  return { firstName, lastName };
}

function extractDomain(companyName: string): string {
  const cleaned = companyName.toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "");
  return `${cleaned}.com`;
}

export async function scrapeCompanyFollowers(
  companyUrl: string,
  onProgress: ProgressCallback
): Promise<ScrapedFollower[]> {
  const followers: ScrapedFollower[] = [];
  
  try {
    onProgress({
      status: "authenticating",
      progress: 0,
      totalFollowers: 0,
      scrapedCount: 0,
      followers: [],
    });

    const ctx = await getContext();
    const page = await ctx.newPage();

    // Navigate to LinkedIn (user needs to be logged in via session)
    await page.goto("https://www.linkedin.com/", { waitUntil: "domcontentloaded" });
    
    // Check if logged in
    const isLoggedIn = await page.locator('[data-control-name="identity_welcome_message"]').count() > 0 ||
                       await page.locator('.global-nav__me-photo').count() > 0 ||
                       await page.locator('[data-test-id="nav-settings-menu"]').count() > 0;
    
    if (!isLoggedIn) {
      // Check for login wall
      const hasLoginWall = await page.locator('input[id="session_key"]').count() > 0;
      
      if (hasLoginWall) {
        onProgress({
          status: "failed",
          progress: 0,
          totalFollowers: 0,
          scrapedCount: 0,
          followers: [],
          error: "LinkedIn login required. Please log into LinkedIn in a browser first, then try again.",
        });
        await page.close();
        return [];
      }
    }

    onProgress({
      status: "scraping",
      progress: 10,
      totalFollowers: 0,
      scrapedCount: 0,
      followers: [],
    });

    // Extract company identifier from URL
    const companyMatch = companyUrl.match(/linkedin\.com\/company\/([^\/\?]+)/);
    if (!companyMatch) {
      onProgress({
        status: "failed",
        progress: 0,
        totalFollowers: 0,
        scrapedCount: 0,
        followers: [],
        error: "Invalid LinkedIn company URL",
      });
      await page.close();
      return [];
    }

    const companyId = companyMatch[1];
    
    // Navigate to company followers page
    // Note: LinkedIn doesn't have a public followers list, so we'll scrape the company page
    // and then search for people who work at similar companies
    const followersUrl = `https://www.linkedin.com/company/${companyId}/`;
    
    await page.goto(followersUrl, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(2000);

    // Try to get follower count from company page
    let followerCount = 0;
    try {
      const followerText = await page.locator('.org-top-card-secondary-content__follower-count').textContent();
      if (followerText) {
        const match = followerText.match(/[\d,]+/);
        if (match) {
          followerCount = parseInt(match[0].replace(/,/g, ""), 10);
        }
      }
    } catch (e) {
      console.log("Could not get follower count");
    }

    // LinkedIn doesn't provide direct follower list access
    // Instead, we'll scrape employees/people who engage with the company
    // This simulates what you'd get from Sales Navigator
    
    // Navigate to company's people page
    const peopleUrl = `https://www.linkedin.com/company/${companyId}/people/`;
    await page.goto(peopleUrl, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(2000);

    onProgress({
      status: "scraping",
      progress: 30,
      totalFollowers: followerCount || 50,
      scrapedCount: 0,
      followers: [],
    });

    // Scroll and collect people
    let previousHeight = 0;
    let scrollAttempts = 0;
    const maxScrollAttempts = 5;
    
    while (scrollAttempts < maxScrollAttempts) {
      // Collect visible profile cards
      const profileCards = await page.locator('.org-people-profile-card').all();
      
      for (const card of profileCards) {
        try {
          const nameEl = await card.locator('.org-people-profile-card__profile-title').first();
          const titleEl = await card.locator('.artdeco-entity-lockup__subtitle').first();
          const linkEl = await card.locator('a[href*="/in/"]').first();
          
          const name = await nameEl.textContent() || "";
          const title = await titleEl.textContent() || "";
          const profileUrl = await linkEl.getAttribute("href") || "";
          
          if (name && !followers.some(f => f.profileUrl === profileUrl)) {
            const { firstName, lastName } = parseName(name.trim());
            
            followers.push({
              id: generateFollowerId(),
              name: name.trim(),
              firstName,
              lastName,
              title: title.trim(),
              company: companyId.replace(/-/g, " "),
              companyDomain: extractDomain(companyId),
              profileUrl: profileUrl.startsWith("http") ? profileUrl : `https://www.linkedin.com${profileUrl}`,
              enrichmentStatus: "pending",
            });
          }
        } catch (e) {
          // Skip invalid cards
        }
      }

      onProgress({
        status: "scraping",
        progress: 30 + Math.min(60, (followers.length / 20) * 60),
        totalFollowers: Math.max(followerCount, followers.length),
        scrapedCount: followers.length,
        followers: [...followers],
      });

      // Scroll down
      const currentHeight = await page.evaluate(() => document.body.scrollHeight);
      if (currentHeight === previousHeight) {
        scrollAttempts++;
      } else {
        scrollAttempts = 0;
      }
      previousHeight = currentHeight;

      await page.evaluate(() => window.scrollBy(0, 500));
      await page.waitForTimeout(1000);

      // Check for "Show more" button
      const showMoreBtn = await page.locator('button:has-text("Show more results")').first();
      if (await showMoreBtn.count() > 0) {
        try {
          await showMoreBtn.click();
          await page.waitForTimeout(2000);
        } catch (e) {
          // Button might not be clickable
        }
      }
    }

    await page.close();

    onProgress({
      status: "completed",
      progress: 100,
      totalFollowers: followers.length,
      scrapedCount: followers.length,
      followers,
    });

    return followers;

  } catch (error: any) {
    console.error("Scraping error:", error);
    onProgress({
      status: "failed",
      progress: 0,
      totalFollowers: 0,
      scrapedCount: 0,
      followers: [],
      error: error.message || "Failed to scrape followers",
    });
    return [];
  }
}

export async function closeBrowser(): Promise<void> {
  if (context) {
    await context.close();
    context = null;
  }
  if (browser) {
    await browser.close();
    browser = null;
  }
}
