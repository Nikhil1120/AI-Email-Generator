import { jsPDF } from "jspdf";
import { FiCopy, FiDownload, FiRefreshCw } from "react-icons/fi";

function EmailPreview({ email, loading, onRegenerate }) {
  const handleCopy = async () => {
    if (!email.subject && !email.body) {
      return;
    }

    const text = `Subject: ${email.subject}\n\n${email.body}`;
    await navigator.clipboard.writeText(text);
  };

  const handleDownloadTxt = () => {
    const text = `Subject: ${email.subject}\n\n${email.body}`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "generated-email.txt";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const document = new jsPDF();
    const text = `Subject: ${email.subject}\n\n${email.body}`;
    const lines = document.splitTextToSize(text, 180);
    document.text(lines, 15, 20);
    document.save("generated-email.pdf");
  };

  return (
    <section className="card">
      <h2>Generated Email</h2>
      <p className="subtext">Preview the AI draft, copy it, or export it.</p>

      {loading ? (
        <div className="placeholder">Generating your email draft...</div>
      ) : email.subject ? (
        <div className="preview">
          <h3>Subject</h3>
          <p className="subject">{email.subject}</p>

          <h3>Body</h3>
          <pre>{email.body}</pre>

          <div className="actions">
            <button type="button" onClick={handleCopy}>
              <FiCopy /> Copy
            </button>
            <button type="button" onClick={handleDownloadTxt}>
              <FiDownload /> Download TXT
            </button>
            <button type="button" onClick={handleDownloadPdf}>
              <FiDownload /> Download PDF
            </button>
            <button type="button" onClick={onRegenerate}>
              <FiRefreshCw /> Regenerate
            </button>
          </div>
        </div>
      ) : (
        <div className="placeholder">
          Your generated email will appear here once you click Generate Email.
        </div>
      )}
    </section>
  );
}

export default EmailPreview;
