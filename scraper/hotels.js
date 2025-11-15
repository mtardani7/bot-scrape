import { chromium } from "playwright";
import { initHotelTable, insertHotel } from "../db.js";

async function scrapeHotels() {
  const browser = await chromium.launch({
    headless: true,
    slowMo: 50,
  });

  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    viewport: { width: 1366, height: 768 },
    locale: "en-US",
    timezoneId: "Asia/Jakarta",
  });

  const page = await context.newPage();

  console.log("Membuka Google Travel...");
  await page.goto("https://www.google.com/travel/search?q=hotel%20bali", {
    waitUntil: "networkidle",
  });

  await page.waitForSelector(
    "html > body > c-wiz:nth-of-type(2) > div > c-wiz > div:nth-of-type(1)"
  );

  let previousCount = 0;
  let hotels = [];

  while (true) {
    const scraped = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll("html > body > c-wiz:nth-of-type(2) > div > c-wiz > div:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(2) > main > c-wiz > span > c-wiz > c-wiz"));
      return items.map((item) => {
        const name = item.querySelector("div > div > div > div > div > div > div > div > h2")?.innerText.trim() || null;
        const rating = item.querySelector("div > div > div > div > div > div:nth-of-type(2) > div > span > a > span")?.innerText.trim() || null;
        const price = item.querySelector("div > div > div > div > div > div > div:nth-of-type(2) > div > a > div > div > div > span:nth-child(2)")?.innerText.trim() || item.querySelector("div > div > div > div > div > div > div:nth-of-type(2) > div > a > div > div > div > div > span:nth-child(2)")?.innerText.trim() || null;
        return { name, rating, price };
      });
    });

    hotels = scraped;

    if (scraped.length === previousCount) break;
    previousCount = scraped.length;
  }

  console.log(`Total data sebelum filter: ${hotels.length}`);

  const validHotels = hotels.filter(hotel => {
    const isValid = hotel.name && hotel.name.trim() !== '' && hotel.name !== null && hotel.name !== undefined;
    if (!isValid) {
      console.log(`Skip data invalid: "${hotel.name}"`);
    }
    
    return isValid;
  });

  console.log(`Total data valid setelah filter: ${validHotels.length}`);
  console.log(`Data di-skip: ${hotels.length - validHotels.length}`);

  const db = await initHotelTable();
  let savedCount = 0;
  let skippedCount = 0;

  for (const hotel of validHotels) {
    try {
      await insertHotel(db, hotel);
      savedCount++;
      console.log(`Disimpan: ${hotel.name}`);
    } catch (error) {
      skippedCount++;
      console.log(`Gagal simpan: ${hotel.name} - ${error.message}`);
    }
  }

  console.log(`\nHasil Penyimpanan:`);
  console.log(`Berhasil disimpan: ${savedCount} hotel`);
  console.log(`Gagal disimpan: ${skippedCount} hotel`);
  console.log(`Total data awal: ${hotels.length} hotel`);
  console.log(`Data valid: ${validHotels.length} hotel`);

  await browser.close();
  
  return validHotels;
}

export { scrapeHotels };