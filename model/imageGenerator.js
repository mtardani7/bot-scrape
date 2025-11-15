import axios from "axios";
import fs from "fs";
import path from "path";
import "dotenv/config";

export async function generateImage(hotelName) {
  const prompt = `
Generate a realistic tropical Balinese hotel image, warm sunset lighting.
Hotel name: ${hotelName}
Style: photorealistic, professional hotel photography
`;

  try {
    const res = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-5-image",
        messages: [
          { 
            role: "user", 
            content: [
              {
                type: "text",
                text: prompt
              }
            ]
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 60000 
      }
    );

    const message = res.data.choices?.[0]?.message;
    
    if (!message || !message.content) {
      console.log("❌ Tidak ada konten yang dikembalikan");
      return null;
    }

    let imageData = null;
    
    if (Array.isArray(message.content)) {
      const imageContent = message.content.find(item => item.type === "image");
      if (imageContent && imageContent.data) {
        imageData = imageContent.data;
      }
    } else if (typeof message.content === 'string') {
      if (message.content.startsWith('data:image')) {
        imageData = message.content.split(',')[1];
      }
    }

    if (!imageData) {
      console.log("❌ Tidak ada gambar dalam respons");
      console.log("Respons:", JSON.stringify(message.content, null, 2));
      return null;
    }

    const generatedDir = path.join(process.cwd(), "generated");
    if (!fs.existsSync(generatedDir)) {
      fs.mkdirSync(generatedDir, { recursive: true });
    }

    const fileName = `${hotelName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.png`;
    const filePath = path.join(generatedDir, fileName);
    
    fs.writeFileSync(filePath, Buffer.from(imageData, "base64"));
    
    console.log(`✅ Gambar berhasil disimpan: ${filePath}`);
    return filePath;

  } catch (err) {
    console.error("❌ Error generate image:", err.response?.data || err.message);
    return null;
  }
}