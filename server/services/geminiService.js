const { GoogleGenerativeAI, SchemaType } = require("@google/generative-ai");

const getPrompt = ({ purpose, tone, length }) =>
  `Write an email that matches the purpose and tone below. Use clear paragraphs. Include a reasonable greeting and closing (use placeholders like [Recipient Name] where needed).

Purpose: ${purpose}
Tone: ${tone}
Target length: ${length} (short = a few sentences, medium = 2–4 short paragraphs, long = 5+ sentences / fuller detail)

Return ONLY a JSON object with keys "subject" and "body" (both strings). No markdown, no code fences, no extra keys.`;

const extractJsonObject = (rawText) => {
  const cleaned = rawText.replace(/```json\s*|```/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("EMAIL_PARSE_FAILED");
    }
    return JSON.parse(cleaned.slice(start, end + 1));
  }
};

const generateEmail = async ({ purpose, tone, length }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log(apiKey);
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_NOT_FOUND");
  }

  const modelName = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  console.log(modelName);
  const genAI = new GoogleGenerativeAI(apiKey);
  console.log(genAI);
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          subject: { type: SchemaType.STRING },
          body: { type: SchemaType.STRING },
        },
        required: ["subject", "body"],
      },
    },
  });
  console.log(model);

  const prompt = getPrompt({ purpose, tone, length });
  const response = await model.generateContent(prompt);
  const text = response.response.text();
  let parsed;
  try {
    parsed = extractJsonObject(text);
  } catch {
    throw new Error("EMAIL_PARSE_FAILED");
  }

  if (!parsed.subject || !parsed.body) {
    throw new Error("INVALID_RESPONSE_FORMAT");
  }

  return {
    subject: String(parsed.subject).trim(),
    body: String(parsed.body).trim(),
  };
};

module.exports = {
  generateEmail,
};
