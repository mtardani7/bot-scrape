import { scrapeHotels } from "./scraper/hotels.js";
import { generateText } from "./model/textGenerator.js";
import { generateImage } from "./model/imageGenerator.js";

async function test() {
  console.log("=== 1. SCRAPING HOTEL ===");
  
  const hotels = await scrapeHotels();
  console.log("Jumlah hotel:", hotels.length);
  console.log("Sample:", hotels[0]);

  if (!hotels || hotels.length === 0) {
    console.log("❌ Scraping gagal atau data kosong");
    return;
  }

  console.log("\n=== 2. GENERATE TEXT ===");

  const generatedText = await generateText(hotels.slice(0, 5));  
  console.log(generatedText);

  if (!generatedText) {
    console.log("❌ Gagal generate text");
    return;
  }

  console.log("\n=== 3. GENERATE IMAGE ===");

  const imageUrl = await generateImage(hotels[0].name);
  console.log("Image URL:", imageUrl);

  if (!imageUrl) {
    console.log("❌ Gagal generate image");
    return;
  }

  console.log("\n🎉 SEMUA FLOW BERHASIL!");
}

test();
