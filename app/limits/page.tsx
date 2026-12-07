import { Prose } from "@/components/ui";

export const metadata = { title: "Honest limits" };

export default function Limits() {
  return (
    <Prose>
      <h1>Honest limits</h1>
      <p>We'd rather tell you what HangUp! can't do than have you trust it for the wrong thing.</p>
      <ul>
        <li>
          HangUp! <strong>trains</strong> recognition and response. It does <strong>not</strong> detect or block real scam calls.
        </li>
        <li>
          Practice gains fade over time. Research on simulated scam training found no significant difference after one month, so repeat
          drills are needed. We remind you, but we haven't measured long-term retention.
        </li>
        <li>
          We have not run a formal study. Any numbers we share from people trying HangUp! come from an informal pilot with friends and
          family, and we label them that way.
        </li>
        <li>
          Speech recognition isn't available in every browser (for example Firefox). You can always tap or type instead. In Chrome,
          speech audio is processed by the browser vendor's service.
        </li>
        <li>
          A Hindi voice may not be installed on every device. Captions are always shown.
        </li>
        <li>There are five fixed scenarios. Real scammers change their scripts faster than we can write new ones.</li>
        <li>The AI caller may occasionally break character, or be less convincing than a real criminal.</li>
        <li>
          Redaction is pattern matching, not perfect understanding. Unusual formats can slip through, and some ordinary numbers (like a
          4-digit amount without “₹”) may be blanked. Please never type real codes or numbers in a drill.
        </li>
        <li>HangUp! is not an emergency service. In an emergency call 112. To report cyber fraud call 1930.</li>
      </ul>

      <h2>What we chose not to build</h2>
      <ul>
        <li>
          <strong>Voice cloning of family members.</strong> A cloned voice of a real person is exactly what scammers want. The safe-word
          habit teaches the same lesson without creating that risk.
        </li>
        <li>
          <strong>Surprise drill calls.</strong> They could frighten people and erode trust in real calls from family. Every drill starts
          with consent.
        </li>
        <li>
          <strong>Real phone calls.</strong> Engaging real numbers isn't needed for the training benefit.
        </li>
        <li>
          <strong>A “scam detector” for real calls.</strong> It couldn't be accurate enough to trust, and false reassurance is a new
          risk.
        </li>
        <li>
          <strong>Accounts, databases or analytics on what you say.</strong> There's nothing to leak if we hold nothing.
        </li>
      </ul>
    </Prose>
  );
}
