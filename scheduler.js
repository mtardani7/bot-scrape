import { scrapeHotels } from "./scraper/hotels.js";
import { generateText } from "./ai/textGenerator.js";
import { generateImage } from "./ai/imageGenerator.js";
import cron from "node-cron"; 

cron.schedule("0 */2 * * *", () => {  
  console.log("Running job every 2 hours...");
  run();
});

async function run() {
  console.log("Scraping hotel...");
  const hotels = await scrapeHotels(); 

  console.log("Generate text...");
  const text = await generateText(hotels.slice(0, 5));

  console.log("Generate image...");
  const image = await generateImage(hotels[0].name);

  console.log("HASIL KONTEN:");
  console.log(text);
  console.log("Image URL:", image);
}

run();
