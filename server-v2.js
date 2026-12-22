import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
  console.error("Falta configurar OPENAI_API_KEY u OPENAI_MODEL.");
  process.exit(1);
}

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Conversación inválida."
      });
    }

    const conversation = messages
      .slice(-12)
      .filter(message =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
      )
      .map(message => ({
        role: message.role,
        content: message.content.slice(0, 4000)
      }));

    if (!conversation.some(message => message.role === "user")) {
      return res.status(400).json({
        error: "Falta un mensaje del usuario."
      });
    }

    const response = await ai.responses.create({
      model: process.env.OPENAI_MODEL,
      instructions: `
        Sos REMMO 1.0.
        Respondé en español con claridad, amabilidad y honestidad.
        GUARD prioriza la ciberseguridad defensiva y autorizada.
        CARE ofrece orientación, pero no reemplaza a profesionales.
        No afirmes haber realizado acciones que no realizaste.
      `,
      input: conversation
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("Error de REMMO:", error.message);

    res.status(500).json({
      error: "No se pudo generar una respuesta."
    });
  }
});

app.listen(PORT, () => {
  console.log(`REMMO funciona en el puerto ${PORT}`);
});