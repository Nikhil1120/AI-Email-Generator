const tones = [
  "Professional",
  "Friendly",
  "Formal",
  "Apology",
  "Request",
  "Thank You",
];

const lengths = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

function EmailForm({
  purpose,
  tone,
  length,
  loading,
  onPurposeChange,
  onToneChange,
  onLengthChange,
  onGenerate,
}) {
  return (
    <form className="card" onSubmit={onGenerate}>
      <h2>Email Generator</h2>
      <p className="subtext">Describe your intent and let AI draft the email.</p>

      <label htmlFor="purpose">Email purpose</label>
      <textarea
        id="purpose"
        rows="6"
        placeholder="Example: Write a resignation email for a one-month notice period."
        value={purpose}
        onChange={(event) => onPurposeChange(event.target.value)}
        required
      />

      <label htmlFor="tone">Tone</label>
      <select
        id="tone"
        value={tone}
        onChange={(event) => onToneChange(event.target.value)}
      >
        {tones.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <label htmlFor="length">Length</label>
      <select
        id="length"
        value={length}
        onChange={(event) => onLengthChange(event.target.value)}
      >
        {lengths.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button type="submit" disabled={loading}>
        {loading ? "Generating..." : "Generate Email"}
      </button>
    </form>
  );
}

export default EmailForm;
