import express from "express";
import OpenAI from "openai";

const app = express();

app.use(express.json({ limit: "20kb" }));

if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
  console.error("Faltan las variables de configuración.");
  process.exit(1);
}

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body?.messages;

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Formato de conversación inválido."
      });
    }

    const conversation = messages
      .slice(-12)
      .filter(message =>
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
      )
      .map(message => ({
        role: message.role,
        content: message.content.slice(0, 4000)
      }));

    if (!conversation.some(message => message.role === "user")) {
      return res.status(400).json({
        error: "No hay ningún mensaje del usuario."
      });
    }

    const response = await ai.responses.create({
      model: process.env.OPENAI_MODEL,
      instructions: `
        Sos REMMO 1.0, un asistente de inteligencia artificial.
        Respondé en español, con claridad, amabilidad y honestidad.
        GUARD debe priorizar la ciberseguridad defensiva y autorizada.
        CARE ofrece orientación, pero no reemplaza a profesionales.
        Nunca afirmes haber realizado acciones que no realizaste.
      `,
      input: conversation
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("Error al procesar el mensaje:", error.message);

    res.status(500).json({
      error: "REMMO tuvo un problema al generar la respuesta."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`REMMO está funcionando en el puerto ${PORT}`);
});
app.use(express.json({ limit: "20kb" }));
app.get("/", (req, res) => {
  res.sendFile("index.html", {
    root: process.cwd()
  });
});
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.sendFile("index.html", {
    root: process.cwd()
  });
});