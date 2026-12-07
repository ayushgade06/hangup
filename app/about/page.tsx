import Link from "next/link";
import { Prose } from "@/components/ui";

export const metadata = { title: "How it works" };

export default function About() {
  return (
    <Prose>
      <h1>How HangUp! works</h1>
      <p>
        We do fire drills because nobody thinks clearly when the building is burning. Scam calls are the same. A “CBI officer” says
        you are under <em>digital arrest</em>, or your “grandson” is crying from a police station, and logic switches off. HangUp!
        lets you rehearse that moment safely, so the right reflex is already there when it matters.
      </p>

      <h2>Who it's for</h2>
      <ul>
        <li>
          <strong>Older adults in India</strong>, who are targeted most and lose the most per call.
        </li>
        <li>
          <strong>The family member who sets it up</strong>: usually a grandchild who sits beside them for the first drill.
        </li>
        <li>
          <strong>Students and first-jobbers</strong>, who get “digital arrest” and parcel calls too.
        </li>
      </ul>

      <h2>What happens in a drill</h2>
      <p>
        The phone rings. A scam caller runs a playbook taken from publicly reported scams: digital arrest, a grandchild in trouble, a
        KYC freeze, a parcel stuck at customs, a tech-support refund. Every organisation is fictional.
      </p>
      <p>
        Each scenario is a sequence of stages, and each stage has one manipulation tactic: authority, fear, urgency, secrecy, emotion,
        a money request, a request for codes, remote access, or an offer too good to be true. Because the scenario engine chooses the
        tactic, the <strong>Manipulation X-ray</strong> labels are correct by construction. They are not guesses from a classifier.
      </p>
      <p>
        When an AI is available, Claude (Anthropic's model) writes each line in character, staying inside the stage the engine picked.
        If the AI is slow, unavailable or declines, a written script takes over instantly and the drill carries on. You'll see a small
        “offline script” label when that happens.
      </p>
      <p>
        You win by doing what keeps people safe: asking who is calling, saying you'll call the official number, asking for the family
        safe word, bringing in family, refusing, or simply hanging up. The outcome and score come from fixed rules, never from the AI.
      </p>

      <h2>Save Nani</h2>
      <p>
        In helper mode you listen in while a scammer calls “Nani”, a warm, sharp grandmother with a cat called Laddoo. She asks you
        what to do at each turning point, and your advice decides what happens. Coaching someone else turned out to be one of the most
        effective ways to learn in research on scam training.
      </p>

      <h2>The evidence behind it</h2>
      <ul>
        <li>
          Indians reported losing about ₹1,935 crore to digital-arrest scams in 2024 across 1,23,672 cases (
          <a href="https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt">Inc42, citing government data</a>).
        </li>
        <li>
          Passive training barely works: in a study of 19,500 employees, embedded phishing training reduced click rates by only about 2% (
          <a href="https://today.ucsd.edu/story/cybersecurity-training-programs-dont-prevent-employees-from-falling-for-phishing-scams">UC San Diego, IEEE S&amp;P 2025</a>).
        </li>
        <li>
          Active, role-based practice works better: older adults who experienced a simulated scam, or helped a simulated victim,
          identified fraud cues significantly better than a control group. The effect faded after a month, so repeat drills matter (
          <a href="https://arxiv.org/html/2601.12324v2">ROLESafe, CHI ’26</a>).
        </li>
        <li>
          The FBI recommends a family secret word against AI voice-clone “family emergency” calls (
          <a href="https://www.ic3.gov/PSA/2024/PSA241203">IC3 PSA I-120324-PSA</a>).
        </li>
      </ul>
      <p>
        HangUp! <strong>trains</strong>. It does not detect or block real calls. Read our <Link href="/limits">honest limits</Link> and{" "}
        <Link href="/privacy">privacy notes</Link>.
      </p>
    </Prose>
  );
}
