import { useState } from "react";
import EmailForm from "./components/EmailForm";
import EmailPreview from "./components/EmailPreview";
import { generateEmailRequest } from "./services/emailService";

function App() {
  const [purpose, setPurpose] = useState("");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("medium");
  const [email, setEmail] = useState({ subject: "", body: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const generateEmail = async (event) => {
    if (event) {
      event.preventDefault();
    }

    try {
      setLoading(true);
      setError("");
      const data = await generateEmailRequest({ purpose, tone, length });
      setEmail(data);
    } catch (apiError) {
      const data = apiError?.response?.data;
      const message =
        data?.error ||
        apiError?.message ||
        "Failed to generate email. Please try again.";
      const details = data?.details ? ` (${data.details})` : "";
      setError(`${message}${details}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={darkMode ? "app dark" : "app"}>
      <header>
        <div>
          <h1>AI-Powered Email Generator</h1>
          <p>Create polished emails with Gemini API in seconds.</p>
        </div>
        <button
          type="button"
          className="mode-toggle"
          onClick={() => setDarkMode((previous) => !previous)}
        >
          {darkMode ? "Switch to Light" : "Switch to Dark"}
        </button>
      </header>

      {error ? <p className="error">{error}</p> : null}

      <section className="grid-layout">
        <EmailForm
          purpose={purpose}
          tone={tone}
          length={length}
          loading={loading}
          onPurposeChange={setPurpose}
          onToneChange={setTone}
          onLengthChange={setLength}
          onGenerate={generateEmail}
        />
        <EmailPreview
          email={email}
          loading={loading}
          onRegenerate={() => generateEmail()}
        />
      </section>
    </main>
  );
}

export default App;
