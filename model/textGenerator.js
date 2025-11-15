import axios from "axios";
import "dotenv/config";

export async function generateText(hotelList) {
  const prompt = `
Buatkan konten promosi hotel berdasarkan data berikut:

${JSON.stringify(hotelList, null, 2)}

Format:
- 2 paragraf deskripsi
- 3 alasan kenapa hotel ini bagus
- Penutup ajakan

Gunakan bahasa pemasaran yang persuasif.
`;

  try {
    const res = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "tngtech/deepseek-r1t2-chimera:free",
        messages: [
          { role: "system", content: "Kamu adalah AI travel content creator." },
          { role: "user", content: prompt }
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    return res.data.choices[0].message.content;
  } catch (err) {
    console.error("Error generate text:", err.response?.data || err);
    return null;
  }
}
