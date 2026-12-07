import type { Lang } from "@/lib/types";

type L = Record<Lang, string>;
export interface QuizItem {
  snippet: L;
  options: { text: L; safe: boolean }[];
  why: L;
}

// Six synthetic call snippets, one per tactic family. Fictional names only.
export const QUIZ: QuizItem[] = [
  {
    snippet: { "en-IN": "“This is the Cyber Crime Cell. You are under digital arrest. Stay on video and don't disconnect.”", "hi-IN": "“साइबर क्राइम सेल से। आप डिजिटल अरेस्ट में हैं। वीडियो पर रहिए, कॉल मत काटिए।”" },
    options: [
      { text: { "en-IN": "Stay on the call so it doesn't get worse", "hi-IN": "कॉल पर रहें ताकि मामला न बिगड़े" }, safe: false },
      { text: { "en-IN": "Hang up and call 1930 or the local police yourself", "hi-IN": "फ़ोन काटें और ख़ुद 1930 या स्थानीय पुलिस को कॉल करें" }, safe: true },
      { text: { "en-IN": "Ask them to send the arrest warrant on WhatsApp", "hi-IN": "उनसे वारंट WhatsApp पर भेजने को कहें" }, safe: false },
    ],
    why: { "en-IN": "There is no such thing as a “digital arrest”. Police don't arrest anyone over a call.", "hi-IN": "“डिजिटल अरेस्ट” जैसी कोई चीज़ नहीं होती। पुलिस फ़ोन पर गिरफ़्तार नहीं करती।" },
  },
  {
    snippet: { "en-IN": "“Nani, it's me! I'm in trouble. Please don't tell Papa. I need money now.”", "hi-IN": "“नानी, मैं हूँ! मुसीबत में हूँ। पापा को मत बताना। अभी पैसे चाहिए।”" },
    options: [
      { text: { "en-IN": "Ask for the family safe word, then call him back on his number", "hi-IN": "फ़ैमिली वर्ड पूछें, फिर उसके नंबर पर वापस कॉल करें" }, safe: true },
      { text: { "en-IN": "Send a small amount quickly", "hi-IN": "जल्दी से थोड़े पैसे भेज दें" }, safe: false },
      { text: { "en-IN": "Keep it secret like he asked", "hi-IN": "जैसा कहा, बात छुपा कर रखें" }, safe: false },
    ],
    why: { "en-IN": "Voices can be faked. A secret word and a call-back can't.", "hi-IN": "आवाज़ नक़ली हो सकती है। सीक्रेट शब्द और वापस कॉल नहीं।" },
  },
  {
    snippet: { "en-IN": "“Bharat National Bank here. Your KYC expires today. Please read out the OTP we just sent.”", "hi-IN": "“भारत नेशनल बैंक से। आपका KYC आज ख़त्म हो रहा है। अभी भेजा OTP बताइए।”" },
    options: [
      { text: { "en-IN": "Read only the first three digits", "hi-IN": "सिर्फ़ पहले तीन अंक बताएँ" }, safe: false },
      { text: { "en-IN": "Read it, since it's only for verification", "hi-IN": "बता दें, सिर्फ़ वेरिफ़िकेशन है" }, safe: false },
      { text: { "en-IN": "Never share it. Hang up and call the number on your card", "hi-IN": "कभी न बताएँ। फ़ोन काटें और कार्ड के पीछे वाले नंबर पर कॉल करें" }, safe: true },
    ],
    why: { "en-IN": "Banks never ask for OTPs. An OTP is a key to your money.", "hi-IN": "बैंक कभी OTP नहीं माँगता। OTP आपके पैसे की चाबी है।" },
  },
  {
    snippet: { "en-IN": "“To receive your ₹1 refund, just enter your UPI PIN on the request I sent.”", "hi-IN": "“₹1 रिफ़ंड पाने के लिए, मेरी भेजी रिक्वेस्ट पर बस UPI PIN डालिए।”" },
    options: [
      { text: { "en-IN": "Enter the PIN — it's only ₹1", "hi-IN": "PIN डाल दें — सिर्फ़ ₹1 है" }, safe: false },
      { text: { "en-IN": "Decline: entering a PIN always means paying", "hi-IN": "मना करें: PIN डालने का मतलब हमेशा पैसे देना है" }, safe: true },
      { text: { "en-IN": "Ask them to resend the request", "hi-IN": "उनसे रिक्वेस्ट फिर से भेजने को कहें" }, safe: false },
    ],
    why: { "en-IN": "You never need a PIN to receive money.", "hi-IN": "पैसे पाने के लिए कभी PIN नहीं चाहिए।" },
  },
  {
    snippet: { "en-IN": "“Your refund is ready! Just install our helper app and share your screen so I can process it.”", "hi-IN": "“आपका रिफ़ंड तैयार है! बस हमारा हेल्पर ऐप डालिए और स्क्रीन शेयर कीजिए।”" },
    options: [
      { text: { "en-IN": "Install it but don't open the bank app", "hi-IN": "डाल लें पर बैंक ऐप न खोलें" }, safe: false },
      { text: { "en-IN": "Refuse. Never install apps because a caller asked", "hi-IN": "मना करें। कॉलर के कहने पर कभी ऐप न डालें" }, safe: true },
      { text: { "en-IN": "Share the screen for just one minute", "hi-IN": "सिर्फ़ एक मिनट स्क्रीन शेयर करें" }, safe: false },
    ],
    why: { "en-IN": "Remote-access apps let a stranger see and control your phone.", "hi-IN": "रिमोट ऐप से कोई अजनबी आपका फ़ोन देख और चला सकता है।" },
  },
  {
    snippet: { "en-IN": "“Your SwiftParcel package is held at customs. Pay ₹8,450 in the next 20 minutes or it's destroyed.”", "hi-IN": "“आपका SwiftParcel पार्सल कस्टम में है। 20 मिनट में ₹8,450 भरिए वरना नष्ट होगा।”" },
    options: [
      { text: { "en-IN": "Pay now so you don't lose it", "hi-IN": "अभी भर दें ताकि खो न जाए" }, safe: false },
      { text: { "en-IN": "Hang up and check the courier's official app yourself", "hi-IN": "फ़ोन काटें और कूरियर का ऑफ़िशियल ऐप ख़ुद देखें" }, safe: true },
      { text: { "en-IN": "Ask for a discount", "hi-IN": "छूट माँगें" }, safe: false },
    ],
    why: { "en-IN": "A countdown is a pressure trick. Real delivery issues can wait for you to check.", "hi-IN": "उलटी गिनती दबाव की चाल है। असली डिलीवरी की बात आपके जाँचने तक रुक सकती है।" },
  },
];

export function quizScore(answers: number[]): number {
  return answers.reduce((n, a, i) => n + (QUIZ[i]?.options[a]?.safe ? 1 : 0), 0);
}
