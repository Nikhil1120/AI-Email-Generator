const { generateEmail } = require("../services/geminiService");

const generateEmailController = async (req, res, next) => {
  try {
    const { purpose, tone, length = "medium" } = req.body;

    if (!purpose || !tone) {
      return res.status(400).json({
        error: "Purpose and tone are required.",
      });
    }

    const email = await generateEmail({ purpose, tone, length });
    console.log(email);
    return res.status(200).json(email);
  } catch (error) {
    if (error.message === "GEMINI_API_KEY_NOT_FOUND") {
      return res.status(500).json({
        error: "Gemini API key is missing. Set GEMINI_API_KEY in server/.env",
      });
    }

    if (
      error.message === "INVALID_RESPONSE_FORMAT" ||
      error.message === "EMAIL_PARSE_FAILED"
    ) {
      return res.status(502).json({
        error:
          "Could not read the model response. Try again, or set GEMINI_MODEL in server/.env (e.g. gemini-2.0-flash or gemini-1.5-flash).",
        details: error.message,
      });
    }

    const upstreamStatus = error.status ?? error.statusCode;
    if (upstreamStatus && upstreamStatus >= 400) {
      return res.status(502).json({
        error: "Gemini API request failed.",
        details: error.message,
      });
    }

    return next(error);
  }
};

module.exports = {
  generateEmailController,
};
