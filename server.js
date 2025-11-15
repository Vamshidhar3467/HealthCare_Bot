import express from "express";
import dotenv from "dotenv";
import textToSpeech from "@google-cloud/text-to-speech";
import bodyParser from "body-parser";

dotenv.config();

const app = express();
app.use(bodyParser.json());

const client = new textToSpeech.TextToSpeechClient();

app.post("/api/tts", async (req, res) => {
  try {
    const { text, voiceName } = req.body;
    const languageCode = voiceName.split("-").slice(0, 2).join("-");

    const request = {
      input: { text },
      voice: { languageCode, name: voiceName },
      audioConfig: { audioEncoding: "MP3" },
      enableTimePointing: ["WORD"], // Request word-level timestamps
    };

    const [response] = await client.synthesizeSpeech(request);

    // Log full response to inspect for phoneme/viseme timing data
    console.log("Google TTS response:", JSON.stringify(response, null, 2));

    res.json({
      audioContent: response.audioContent,
      timepoints: response.timepoints,
    });
  } catch (error) {
    console.error("TTS synthesis failed:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
