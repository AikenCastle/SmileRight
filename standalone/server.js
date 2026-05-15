import "dotenv/config";
import express from "express";
import cors from "cors";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import OpenAI, { toFile } from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.error("ERROR: OPENAI_API_KEY is not set. Create a .env file — see .env.example");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.static(path.join(__dirname, "public")));

function buildPrompt(whitenLevel, fillGaps) {
  const desc =
    whitenLevel > 0.7 ? "dramatically whiter and brighter"
    : whitenLevel > 0.4 ? "noticeably whiter and brighter"
    : "slightly whiter and brighter";
  let prompt = `Enhance the teeth in this photo to make them ${desc}. Remove any stains, yellowing, or discoloration. Make the teeth look clean, healthy, and natural like a professional whitening treatment. Keep everything else in the image exactly the same — only modify the teeth.`;
  if (fillGaps) {
    prompt += " Additionally, fill in any gaps or missing teeth with natural-looking teeth that match the surrounding teeth in shape, size, and colour. The result should look completely seamless.";
  }
  return prompt;
}

async function enhanceImage(base64, mimeType, whitenLevel, fillGaps) {
  const ext = mimeType === "image/png" ? "png" : "jpg";
  const tmpPath = path.join(os.tmpdir(), `smile-right_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`);
  try {
    fs.writeFileSync(tmpPath, Buffer.from(base64, "base64"));
    const imageFile = await toFile(fs.createReadStream(tmpPath), `image.${ext}`, { type: mimeType });
    const response = await openai.images.edit({
      model: "gpt-image-1",
      image: imageFile,
      prompt: buildPrompt(whitenLevel, fillGaps),
      size: "1024x1024",
    });
    return { resultBase64: response.data[0]?.b64_json ?? "", mimeType: "image/png" };
  } finally {
    try { fs.unlinkSync(tmpPath); } catch {}
  }
}

app.post("/api/enhance-photo", async (req, res) => {
  const { imageBase64, mimeType = "image/jpeg", whitenLevel = 0.7, fillGaps = false } = req.body;
  if (!imageBase64) return res.status(400).json({ error: "imageBase64 is required" });
  try {
    res.json(await enhanceImage(imageBase64, mimeType, whitenLevel, fillGaps));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process image. Please try again." });
  }
});

app.post("/api/enhance-video-frame", async (req, res) => {
  const { frameBase64, mimeType = "image/jpeg", whitenLevel = 0.7, fillGaps = false } = req.body;
  if (!frameBase64) return res.status(400).json({ error: "frameBase64 is required" });
  try {
    res.json(await enhanceImage(frameBase64, mimeType, whitenLevel, fillGaps));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process frame. Please try again." });
  }
});

app.get("/api/healthz", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Smile Right running on http://localhost:${PORT}`));
