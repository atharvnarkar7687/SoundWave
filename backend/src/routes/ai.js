
import express from "express";
import { GoogleGenAI } from "@google/genai";
import { Song } from "../models/Song.js";

const router = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODEL_NAME = "gemini-3.5-flash-lite";

router.post("/chat", async (req, res, next) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return res.status(400).json({
        message: "Please enter a message."
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        message: "Message must be 1000 characters or fewer."
      });
    }

    const songs = await Song.find({})
      .select("title artist album genre year duration isPlayable popularity")
      .limit(150)
      .lean();

    const catalog = songs.map((song) => ({
      id: song._id.toString(),
      title: song.title,
      artist: song.artist,
      album: song.album,
      genre: song.genre,
      year: song.year,
      duration: song.duration,
      isPlayable: song.isPlayable,
      popularity: song.popularity
    }));

    const prompt = `
You are SoundWave AI, a friendly music assistant.

Help users with:
- Music-related questions.
- Mood-based song recommendations.
- Artist and genre discovery.
- Music suggestions from the SoundWave catalog.

Rules:
- Recommend songs only from the supplied catalog.
- Never invent catalog songs.
- If a song is unavailable, say so honestly.
- Keep responses friendly and concise.

SoundWave music catalog:
${JSON.stringify(catalog)}

User message:
${message}
`;

    const response = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      store: false
    });

    const reply = response.output_text;

    if (!reply) {
      return res.status(502).json({
        message: "Gemini did not return a response. Please try again."
      });
    }

    res.json({
      reply,
      model: MODEL_NAME
    });

  } catch (error) {
    console.error("Gemini AI error:", error);
    next(error);
  }
});

export default router;
