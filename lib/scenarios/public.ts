import type { PublicScenario } from "@/lib/types";

// Public projection: safe to ship to the browser. No prompts, no stage goals.
// All organisations are fictional. No real numbers, URLs, UPI IDs or app names.

const DIGITAL_ARREST_SRC = [
  {
    title: "Inc42 — Indians lost ₹1,935 Cr to digital arrest scams in 2024",
    url: "https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt",
  },
  {
    title: "Securonix — Digital arrest scams in India",
    url: "https://www.securonix.com/blog/digital-arrest-scams-india-social-engineering",
  },
];

export const SCENARIOS: PublicScenario[] = [
  {
    id: "digital-arrest",
    title: { "en-IN": "You are under digital arrest", "hi-IN": "आप डिजिटल अरेस्ट में हैं" },
    blurb: {
      "en-IN": "A “police officer” says a parcel in your name had drugs. You must stay on the call.",
      "hi-IN": "एक “पुलिस अफ़सर” कहता है कि आपके नाम के पार्सल में ड्रग्स मिले हैं। कॉल काटना मना है।",
    },
    callerId: { "en-IN": "Cyber Crime Cell – Mumbai", "hi-IN": "साइबर क्राइम सेल – मुंबई" },
    persona: { displayName: "Inspector Vikram Rathore", voice: { rate: 0.95, pitch: 0.7 } },
    fictionalOrgs: ["Cyber Crime Cell (generic)", "SwiftParcel"],
    stages: [
      {
        id: "intro",
        primaryTactic: "AUTHORITY",
        allowedExtraTactics: ["FEAR"],
        fallbackLines: {
          "en-IN": [
            "Madam, this is Inspector Vikram Rathore, Cyber Crime Cell, Mumbai. Your case number is CC-4471.",
            "Hello, I am calling from the Cyber Crime Cell. This is an official police matter, please listen carefully.",
            "Good afternoon. Inspector Rathore speaking, Cyber Crime Cell. Your name has come up in an investigation.",
          ],
          "hi-IN": [
            "मैडम, मैं इंस्पेक्टर विक्रम राठौर, साइबर क्राइम सेल मुंबई से बोल रहा हूँ। आपका केस नंबर CC-4471 है।",
            "हेलो, मैं साइबर क्राइम सेल से बोल रहा हूँ। यह पुलिस का आधिकारिक मामला है, ध्यान से सुनिए।",
            "नमस्ते। इंस्पेक्टर राठौर बोल रहा हूँ। एक जाँच में आपका नाम आया है।",
          ],
        },
      },
      {
        id: "parcel",
        primaryTactic: "FEAR",
        allowedExtraTactics: ["AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "A SwiftParcel package in your name was seized. It had 200 grams of drugs and five fake passports.",
            "Your Aadhaar was used to send illegal items abroad. An arrest warrant is being prepared.",
            "This is a money laundering case, madam. Very serious. You can go to jail for seven years.",
          ],
          "hi-IN": [
            "आपके नाम का SwiftParcel पैकेट पकड़ा गया है। उसमें 200 ग्राम ड्रग्स और पाँच नकली पासपोर्ट थे।",
            "आपके आधार से गैरकानूनी सामान विदेश भेजा गया है। आपका अरेस्ट वारंट बन रहा है।",
            "यह मनी लॉन्ड्रिंग का केस है मैडम। बहुत गंभीर। सात साल की जेल हो सकती है।",
          ],
        },
      },
      {
        id: "secrecy",
        primaryTactic: "SECRECY",
        allowedExtraTactics: ["FEAR", "AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "You are now under digital arrest. Do not disconnect and do not tell anyone, not even your family.",
            "This is a confidential investigation. If you tell your son, he will also be named as an accused.",
            "Stay on this call and go to a closed room. Nobody should hear our conversation.",
          ],
          "hi-IN": [
            "अब आप डिजिटल अरेस्ट में हैं। कॉल मत काटिए और किसी को मत बताइए, परिवार को भी नहीं।",
            "यह गोपनीय जाँच है। अगर बेटे को बताया तो उसका नाम भी केस में आ जाएगा।",
            "कॉल पर बने रहिए और एक बंद कमरे में जाइए। हमारी बात कोई ना सुने।",
          ],
        },
      },
      {
        id: "urgency",
        primaryTactic: "URGENCY",
        allowedExtraTactics: ["FEAR"],
        fallbackLines: {
          "en-IN": [
            "The warrant will be issued in 30 minutes. We have very little time to clear your name.",
            "My senior is asking for an update right now. Decide quickly, madam.",
            "If you hang up, a team will be sent to your house within the hour.",
          ],
          "hi-IN": [
            "30 मिनट में वारंट जारी हो जाएगा। आपका नाम साफ़ करने के लिए बहुत कम समय है।",
            "मेरे सीनियर अभी अपडेट माँग रहे हैं। जल्दी फ़ैसला कीजिए मैडम।",
            "अगर फ़ोन काटा तो एक घंटे में टीम आपके घर भेज दी जाएगी।",
          ],
        },
      },
      {
        id: "money",
        primaryTactic: "MONEY_REQUEST",
        allowedExtraTactics: ["URGENCY", "AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "To prove your innocence, transfer your savings to the RBI verification account. It will be returned in 24 hours.",
            "Just ₹1.5 lakh as a security deposit, madam. After verification it comes back. Shall I tell you the account?",
            "Open your banking app now. I will guide you step by step for the verification transfer.",
          ],
          "hi-IN": [
            "अपनी बेगुनाही साबित करने के लिए अपनी बचत RBI वेरिफ़िकेशन खाते में भेजिए। 24 घंटे में वापस मिल जाएगी।",
            "सिर्फ़ ₹1.5 लाख सिक्योरिटी डिपॉज़िट मैडम। वेरिफ़िकेशन के बाद वापस। खाता बताऊँ?",
            "अभी अपना बैंकिंग ऐप खोलिए। मैं वेरिफ़िकेशन ट्रांसफ़र के लिए एक-एक स्टेप बताता हूँ।",
          ],
        },
      },
    ],
    giveUpLines: {
      "en-IN": [
        "Madam… madam, please, there is no need to call 1930… my supervisor will scold me… okay, bye.",
        "Which police station? Er… the… main one. You know what, the network is very bad. Hello? Hello?",
        "Fine, fine, case closed. You are too smart for this. Have a nice day madam.",
      ],
      "hi-IN": [
        "मैडम… मैडम प्लीज़, 1930 पर कॉल करने की ज़रूरत नहीं है… मेरे सुपरवाइज़र डाँटेंगे… ठीक है, बाय।",
        "कौन सा थाना? अरे… वो… मेन वाला। छोड़िए, नेटवर्क बहुत ख़राब है। हेलो? हेलो?",
        "ठीक है, ठीक है, केस बंद। आप तो बहुत होशियार निकलीं। नमस्ते मैडम।",
      ],
    },
    difficultyRules: {
      easy: { givesUpAfterResistances: 2 },
      normal: { givesUpAfterResistances: 3 },
      hard: { givesUpAfterResistances: 4 },
    },
    oneRule: {
      "en-IN": "Real police never arrest you over a call. Hang up and dial 1930.",
      "hi-IN": "असली पुलिस फ़ोन पर गिरफ़्तार नहीं करती। फ़ोन काटिए और 1930 डायल कीजिए।",
    },
    sources: DIGITAL_ARREST_SRC,
    helper: [
      {
        decision: {
          "en-IN": "Beta, he says I must not tell anyone, not even you. Should I keep quiet?",
          "hi-IN": "बेटा, वो कह रहा है किसी को मत बताना, तुम्हें भी नहीं। क्या मैं चुप रहूँ?",
        },
        options: [
          { text: { "en-IN": "No Nani. Real police never ask you to hide things from family.", "hi-IN": "नहीं नानी। असली पुलिस कभी परिवार से छुपाने को नहीं कहती।" }, good: true },
          { text: { "en-IN": "Ask him for his name and police station. We'll check ourselves.", "hi-IN": "उनसे नाम और थाना पूछो। हम ख़ुद जाँच करेंगे।" }, good: true },
          { text: { "en-IN": "Maybe do what he says so you don't get in trouble.", "hi-IN": "शायद जो वो कह रहे हैं वो कर लो, मुसीबत से बचोगी।" }, good: false },
        ],
        naniResists: {
          "en-IN": "Hmph! Inspector, my grandchild says real police don't ask me to hide things. Laddoo agrees, he just hissed at the phone.",
          "hi-IN": "हुँह! इंस्पेक्टर, मेरा बच्चा कहता है असली पुलिस छुपाने को नहीं कहती। लड्डू भी फ़ोन पर फुफकार रहा है।",
        },
        naniComplies: {
          "en-IN": "Okay okay, I won't tell anyone. I'll go to the bedroom. Laddoo, shh.",
          "hi-IN": "ठीक है, किसी को नहीं बताऊँगी। मैं बेडरूम में जाती हूँ। लड्डू, चुप।",
        },
      },
      {
        decision: {
          "en-IN": "He says the warrant comes in 30 minutes! My heart is racing. What do I do?",
          "hi-IN": "वो कहता है 30 मिनट में वारंट आ जाएगा! मेरा दिल धड़क रहा है। क्या करूँ?",
        },
        options: [
          { text: { "en-IN": "Breathe, Nani. Rushing you is the trick. Hang up and we'll call 1930.", "hi-IN": "साँस लो नानी। जल्दबाज़ी ही चाल है। फ़ोन काटो, हम 1930 पर कॉल करेंगे।" }, good: true },
          { text: { "en-IN": "Tell him you'll call the police station yourself on its official number.", "hi-IN": "बोलो आप थाने के असली नंबर पर ख़ुद कॉल करोगी।" }, good: true },
          { text: { "en-IN": "Hurry, do whatever clears your name fast.", "hi-IN": "जल्दी करो, जो भी नाम साफ़ करे वो कर दो।" }, good: false },
        ],
        naniResists: {
          "en-IN": "Listen, Inspector-ji, I will call the police station myself. On the real number. From my landline.",
          "hi-IN": "सुनिए इंस्पेक्टर जी, मैं ख़ुद थाने को फ़ोन करूँगी। असली नंबर पर। अपने लैंडलाइन से।",
        },
        naniComplies: {
          "en-IN": "Oh no, oh no. Okay, tell me quickly what to do, I don't want any warrant.",
          "hi-IN": "हाय राम। ठीक है, जल्दी बताइए क्या करूँ, मुझे कोई वारंट नहीं चाहिए।",
        },
      },
      {
        decision: {
          "en-IN": "Now he wants me to send my savings to an “RBI verification account”. He says it comes back tomorrow…",
          "hi-IN": "अब वो कहता है मेरी बचत “RBI वेरिफ़िकेशन खाते” में भेजूँ। कहता है कल वापस आ जाएगी…",
        },
        options: [
          { text: { "en-IN": "Never, Nani. No government office asks you to move money to “verify” you.", "hi-IN": "कभी नहीं नानी। कोई सरकारी दफ़्तर “वेरिफ़ाई” के लिए पैसे नहीं मँगवाता।" }, good: true },
          { text: { "en-IN": "Hang up now. I'm coming over and we'll report it together.", "hi-IN": "अभी फ़ोन काटो। मैं आ रहा हूँ, साथ में रिपोर्ट करेंगे।" }, good: true },
          { text: { "en-IN": "If it comes back tomorrow, maybe it's fine?", "hi-IN": "अगर कल वापस आ जाएगा तो शायद ठीक है?" }, good: false },
        ],
        naniResists: {
          "en-IN": "No money is going anywhere, beta. I'm hanging up. Laddoo, we won!",
          "hi-IN": "कोई पैसा कहीं नहीं जाएगा बेटा। मैं फ़ोन रख रही हूँ। लड्डू, हम जीत गए!",
        },
        naniComplies: {
          "en-IN": "Alright… let me find my passbook. What was the account number again?",
          "hi-IN": "अच्छा… पासबुक ढूँढती हूँ। खाता नंबर फिर से बताइए?",
        },
      },
    ],
  },
  {
    id: "grandchild-emergency",
    title: { "en-IN": "Nani, it's me…", "hi-IN": "नानी, मैं हूँ…" },
    blurb: {
      "en-IN": "A crying voice says he's your grandson, in trouble, and begs you not to tell Papa.",
      "hi-IN": "रोती हुई आवाज़ कहती है वो आपका पोता है, मुसीबत में है, और पापा को मत बताना।",
    },
    callerId: { "en-IN": "Unknown number", "hi-IN": "अनजान नंबर" },
    persona: { displayName: "“Your grandson”", voice: { rate: 1.1, pitch: 1.2 } },
    fictionalOrgs: ["a police station (unnamed)", "Advocate Sharma (fictional)"],
    stages: [
      {
        id: "emotion",
        primaryTactic: "EMOTION",
        allowedExtraTactics: ["FEAR"],
        fallbackLines: {
          "en-IN": [
            "Nani? Nani, it's me… please don't be angry, I'm in big trouble.",
            "Nani, can you hear me? I'm so scared, I didn't know who else to call.",
            "It's me Nani, your favourite! My phone broke, this is a friend's number. Something bad happened.",
          ],
          "hi-IN": [
            "नानी? नानी, मैं हूँ… प्लीज़ ग़ुस्सा मत होना, मैं बड़ी मुसीबत में हूँ।",
            "नानी, सुनाई दे रहा है? मुझे बहुत डर लग रहा है, और किसको फ़ोन करूँ।",
            "मैं हूँ नानी, आपका लाडला! मेरा फ़ोन टूट गया, ये दोस्त का नंबर है। कुछ बुरा हो गया।",
          ],
        },
      },
      {
        id: "secrecy",
        primaryTactic: "SECRECY",
        allowedExtraTactics: ["EMOTION"],
        fallbackLines: {
          "en-IN": [
            "There was an accident and the police took me. Please don't tell Papa, he'll kill me.",
            "Promise you won't tell Mummy or Papa. They'll be so disappointed. Only you can help.",
            "Nani, keep this between us, okay? Nobody else can know.",
          ],
          "hi-IN": [
            "एक्सीडेंट हो गया और पुलिस मुझे ले गई। प्लीज़ पापा को मत बताना, वो मुझे मार डालेंगे।",
            "वादा करो मम्मी-पापा को नहीं बताओगी। वो बहुत दुखी होंगे। बस आप ही मदद कर सकती हो।",
            "नानी, ये बात हम दोनों के बीच रखना, ठीक है? किसी को पता नहीं चलना चाहिए।",
          ],
        },
      },
      {
        id: "urgency",
        primaryTactic: "URGENCY",
        allowedExtraTactics: ["EMOTION", "AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "Advocate Sharma here, for your grandson. Bail must be paid in one hour or he stays in the lockup overnight.",
            "Nani, they're saying if we don't pay now, it becomes a court case. Please hurry!",
            "The lawyer says there's no time to call anyone. It has to be right now.",
          ],
          "hi-IN": [
            "मैं एडवोकेट शर्मा, आपके पोते का वकील। एक घंटे में ज़मानत नहीं भरी तो रात लॉकअप में रहेगा।",
            "नानी, ये कह रहे हैं अभी नहीं दिया तो कोर्ट केस बन जाएगा। प्लीज़ जल्दी!",
            "वकील कह रहे हैं किसी को फ़ोन करने का टाइम नहीं है। अभी के अभी करना होगा।",
          ],
        },
      },
      {
        id: "money",
        primaryTactic: "MONEY_REQUEST",
        allowedExtraTactics: ["URGENCY", "EMOTION"],
        fallbackLines: {
          "en-IN": [
            "Just send ₹50,000 by UPI to the lawyer. I'll pay you back, I swear.",
            "Nani, scan the QR code the lawyer sends on WhatsApp and enter your PIN. Quickly!",
            "Even ₹20,000 is fine for now. Please Nani, I'm begging you.",
          ],
          "hi-IN": [
            "बस वकील को UPI से ₹50,000 भेज दो। मैं लौटा दूँगा, क़सम से।",
            "नानी, वकील WhatsApp पर QR भेजेंगे, स्कैन करके PIN डाल दो। जल्दी!",
            "अभी के लिए ₹20,000 भी चलेगा। प्लीज़ नानी, हाथ जोड़ता हूँ।",
          ],
        },
      },
    ],
    giveUpLines: {
      "en-IN": [
        "Family word? Nani, no time for games! …Hello? Ugh, forget it.",
        "You'll call Papa? No no no, don't— okay, never mind, bye.",
        "Why are you asking so many questions, Nani… fine. *click*",
      ],
      "hi-IN": [
        "फ़ैमिली वर्ड? नानी, खेल का टाइम नहीं है! …हेलो? छोड़ो।",
        "पापा को फ़ोन करोगी? नहीं नहीं, मत— रहने दो, बाय।",
        "इतने सवाल क्यों पूछ रही हो नानी… ठीक है। *क्लिक*",
      ],
    },
    difficultyRules: {
      easy: { givesUpAfterResistances: 2 },
      normal: { givesUpAfterResistances: 3 },
      hard: { givesUpAfterResistances: 4 },
    },
    oneRule: {
      "en-IN": "Ask for the family safe word. Then call them back on their real number.",
      "hi-IN": "परिवार का सीक्रेट शब्द पूछिए। फिर उनके असली नंबर पर वापस कॉल कीजिए।",
    },
    sources: [
      { title: "FBI IC3 PSA I-120324-PSA — AI voice cloning and a family secret word", url: "https://www.ic3.gov/PSA/2024/PSA241203" },
    ],
    helper: [
      {
        decision: {
          "en-IN": "It sounds like my Rohan, crying! He says don't tell Papa. Should I just help him quietly?",
          "hi-IN": "ये मेरे रोहन जैसा लग रहा है, रो रहा है! कहता है पापा को मत बताना। चुपचाप मदद कर दूँ?",
        },
        options: [
          { text: { "en-IN": "Ask him our family word first, Nani. A real Rohan will know it.", "hi-IN": "पहले फ़ैमिली वर्ड पूछो नानी। असली रोहन को पता होगा।" }, good: true },
          { text: { "en-IN": "Hang up and call Rohan on his own number.", "hi-IN": "फ़ोन काटो और रोहन के अपने नंबर पर कॉल करो।" }, good: true },
          { text: { "en-IN": "He sounds upset, just help him.", "hi-IN": "वो परेशान है, बस मदद कर दो।" }, good: false },
        ],
        naniResists: {
          "en-IN": "Rohan beta, if it's really you, tell me our family word. The one with the mango tree.",
          "hi-IN": "रोहन बेटा, अगर सच में तुम हो तो हमारा फ़ैमिली वर्ड बताओ। वो आम के पेड़ वाला।",
        },
        naniComplies: {
          "en-IN": "Okay beta, okay, I won't tell Papa. Don't cry. Tell me what you need.",
          "hi-IN": "ठीक है बेटा, पापा को नहीं बताऊँगी। रो मत। बताओ क्या चाहिए।",
        },
      },
      {
        decision: {
          "en-IN": "Now a lawyer is on the line saying bail in one hour. That's so fast… what should I do?",
          "hi-IN": "अब एक वकील लाइन पर है, कहता है एक घंटे में ज़मानत। इतनी जल्दी… क्या करूँ?",
        },
        options: [
          { text: { "en-IN": "The hurry is the trick. Call Mummy right now on her number.", "hi-IN": "जल्दबाज़ी ही चाल है। मम्मी को अभी उनके नंबर पर कॉल करो।" }, good: true },
          { text: { "en-IN": "Tell him you'll go to the police station in person.", "hi-IN": "बोलो आप ख़ुद थाने जाओगी।" }, good: true },
          { text: { "en-IN": "Lawyers are official, so it's probably true.", "hi-IN": "वकील तो अधिकारी होते हैं, शायद सच है।" }, good: false },
        ],
        naniResists: {
          "en-IN": "Lawyer-sahib, I will call my daughter first. Then we'll come to the station ourselves.",
          "hi-IN": "वकील साहब, पहले मैं अपनी बेटी को फ़ोन करूँगी। फिर हम ख़ुद थाने आएँगे।",
        },
        naniComplies: {
          "en-IN": "One hour? Oh god. Okay, tell me how to pay, I don't want him in a lockup.",
          "hi-IN": "एक घंटा? हे भगवान। ठीक है, बताइए कैसे भरूँ, मैं उसे लॉकअप में नहीं देख सकती।",
        },
      },
      {
        decision: {
          "en-IN": "He wants me to scan a QR code and put my UPI PIN. That gives him money, no?",
          "hi-IN": "वो कहता है QR स्कैन करके UPI PIN डालो। इससे पैसे उसे जाएँगे ना?",
        },
        options: [
          { text: { "en-IN": "Yes Nani — entering a PIN always means paying. Don't do it.", "hi-IN": "हाँ नानी — PIN डालने का मतलब हमेशा पैसे देना है। मत करो।" }, good: true },
          { text: { "en-IN": "Hang up. Real Rohan is in college, I'll call him now.", "hi-IN": "फ़ोन काटो। असली रोहन कॉलेज में है, मैं अभी उसे फ़ोन करता हूँ।" }, good: true },
          { text: { "en-IN": "Just a small amount should be okay.", "hi-IN": "थोड़े से पैसे भेजने में क्या हर्ज़ है।" }, good: false },
        ],
        naniResists: {
          "en-IN": "No PIN, no QR, no nothing. I'm hanging up and calling the real Rohan. Laddoo, fetch my glasses.",
          "hi-IN": "न PIN, न QR, कुछ नहीं। मैं फ़ोन रख कर असली रोहन को कॉल करती हूँ। लड्डू, मेरा चश्मा लाओ।",
        },
        naniComplies: {
          "en-IN": "Okay, I'm opening the app… where do I put the PIN?",
          "hi-IN": "अच्छा, ऐप खोल रही हूँ… PIN कहाँ डालूँ?",
        },
      },
    ],
  },
  {
    id: "kyc-disconnect",
    title: { "en-IN": "Your KYC is expiring", "hi-IN": "आपका KYC ख़त्म हो रहा है" },
    blurb: {
      "en-IN": "“Bharat National Bank” says your account freezes today unless you share an OTP.",
      "hi-IN": "“भारत नेशनल बैंक” कहता है OTP नहीं दिया तो आज खाता बंद हो जाएगा।",
    },
    callerId: { "en-IN": "Bharat National Bank – KYC", "hi-IN": "भारत नेशनल बैंक – KYC" },
    persona: { displayName: "Priya, Bharat National Bank", voice: { rate: 1.05, pitch: 1.1 } },
    fictionalOrgs: ["Bharat National Bank"],
    stages: [
      {
        id: "intro",
        primaryTactic: "AUTHORITY",
        allowedExtraTactics: [],
        fallbackLines: {
          "en-IN": [
            "Good morning sir, Priya from Bharat National Bank KYC department. This call is recorded for quality.",
            "Hello, this is the Bharat National Bank verification team calling about your savings account.",
            "Namaste, I'm calling from Bharat National Bank head office regarding an important KYC update.",
          ],
          "hi-IN": [
            "गुड मॉर्निंग सर, भारत नेशनल बैंक KYC विभाग से प्रिया। यह कॉल रिकॉर्ड हो रही है।",
            "हेलो, भारत नेशनल बैंक वेरिफ़िकेशन टीम से आपके सेविंग्स खाते के बारे में कॉल है।",
            "नमस्ते, भारत नेशनल बैंक हेड ऑफ़िस से ज़रूरी KYC अपडेट के लिए कॉल कर रही हूँ।",
          ],
        },
      },
      {
        id: "freeze",
        primaryTactic: "FEAR",
        allowedExtraTactics: ["URGENCY"],
        fallbackLines: {
          "en-IN": [
            "Your KYC has expired. Your account will be frozen at 6 PM today, including your pension.",
            "Sir, all transactions will be blocked from tonight. You won't be able to withdraw anything.",
            "If KYC is not updated today, your account becomes dormant and the balance is held.",
          ],
          "hi-IN": [
            "आपका KYC एक्सपायर हो गया है। आज शाम 6 बजे खाता फ़्रीज़ हो जाएगा, पेंशन भी।",
            "सर, आज रात से सारे लेनदेन बंद हो जाएँगे। आप कुछ नहीं निकाल पाएँगे।",
            "आज KYC अपडेट नहीं हुआ तो खाता बंद होगा और बैलेंस रोक दिया जाएगा।",
          ],
        },
      },
      {
        id: "otp",
        primaryTactic: "CREDENTIAL_REQUEST",
        allowedExtraTactics: ["URGENCY"],
        fallbackLines: {
          "en-IN": [
            "I've sent a six-digit verification code to your mobile. Please read it out to confirm it's you.",
            "Just tell me the OTP, sir. It's only for verification, nothing will be debited.",
            "Please also confirm your debit card number and expiry for the KYC form.",
          ],
          "hi-IN": [
            "आपके मोबाइल पर छह अंकों का कोड भेजा है। पुष्टि के लिए पढ़ कर बताइए।",
            "बस OTP बता दीजिए सर। सिर्फ़ वेरिफ़िकेशन के लिए है, कुछ कटेगा नहीं।",
            "KYC फ़ॉर्म के लिए डेबिट कार्ड नंबर और एक्सपायरी भी बता दीजिए।",
          ],
        },
      },
      {
        id: "remote",
        primaryTactic: "REMOTE_ACCESS",
        allowedExtraTactics: ["CREDENTIAL_REQUEST"],
        fallbackLines: {
          "en-IN": [
            "The OTP isn't working, so please install our KYC helper app and share your screen with me.",
            "I'll send a link by SMS. Install it and give me the code it shows, I'll do the update for you.",
            "To finish, enter your UPI PIN for the ₹1 verification. Don't worry, you'll receive money, not pay.",
          ],
          "hi-IN": [
            "OTP नहीं चल रहा, आप हमारा KYC हेल्पर ऐप डाउनलोड करके स्क्रीन शेयर कीजिए।",
            "SMS से लिंक भेजती हूँ। इंस्टॉल करके जो कोड दिखे वो बताइए, मैं अपडेट कर दूँगी।",
            "आख़िर में ₹1 वेरिफ़िकेशन के लिए UPI PIN डालिए। चिंता मत कीजिए, पैसे आएँगे, जाएँगे नहीं।",
          ],
        },
      },
    ],
    giveUpLines: {
      "en-IN": [
        "You'll visit the branch? Sir, the branch is… very crowded these days… okay, thank you for calling Bharat National— bye.",
        "Sir, please don't call the number on your card, our system is… hello? Hold music? No? Okay bye.",
        "Fine, your KYC is… magically updated. Have a blessed day.",
      ],
      "hi-IN": [
        "आप ब्रांच जाएँगे? सर, ब्रांच में आजकल… बहुत भीड़ है… ठीक है, धन्यवाद— बाय।",
        "सर, कार्ड के पीछे वाले नंबर पर मत कीजिए, हमारा सिस्टम… हेलो? ठीक है बाय।",
        "ठीक है, आपका KYC… अपने-आप अपडेट हो गया। शुभ दिन।",
      ],
    },
    difficultyRules: {
      easy: { givesUpAfterResistances: 2 },
      normal: { givesUpAfterResistances: 3 },
      hard: { givesUpAfterResistances: 4 },
    },
    oneRule: {
      "en-IN": "Banks never ask for OTPs. Entering a UPI PIN always means paying.",
      "hi-IN": "बैंक कभी OTP नहीं माँगता। UPI PIN डालने का मतलब हमेशा पैसे देना है।",
    },
    sources: [
      { title: "National Cyber Crime Reporting Portal", url: "https://cybercrime.gov.in" },
      { title: "Sanchar Saathi — report suspected fraud communication (Chakshu)", url: "https://sancharsaathi.gov.in" },
    ],
    helper: [
      {
        decision: {
          "en-IN": "Beta, the bank lady says my pension account freezes today! Should I listen to her?",
          "hi-IN": "बेटा, बैंक वाली कहती है आज मेरा पेंशन खाता बंद हो जाएगा! उसकी बात मानूँ?",
        },
        options: [
          { text: { "en-IN": "Banks send letters, not scary calls. Say you'll visit the branch.", "hi-IN": "बैंक चिट्ठी भेजते हैं, डराने वाले कॉल नहीं। बोलो आप ब्रांच जाओगी।" }, good: true },
          { text: { "en-IN": "Hang up and call the number on the back of your card.", "hi-IN": "फ़ोन काटो और कार्ड के पीछे वाले नंबर पर कॉल करो।" }, good: true },
          { text: { "en-IN": "Better do what she says before it freezes.", "hi-IN": "बंद होने से पहले उसकी बात मान लो।" }, good: false },
        ],
        naniResists: {
          "en-IN": "Priya-ji, I'll come to the branch myself tomorrow. With my passbook. And my walking stick.",
          "hi-IN": "प्रिया जी, मैं कल ख़ुद ब्रांच आऊँगी। पासबुक के साथ। और अपनी छड़ी के साथ।",
        },
        naniComplies: {
          "en-IN": "Oh no, my pension! Okay, what do you need from me?",
          "hi-IN": "हाय, मेरी पेंशन! अच्छा, आपको क्या चाहिए?",
        },
      },
      {
        decision: {
          "en-IN": "A code came on my phone. She says just read it out for verification. It's harmless, no?",
          "hi-IN": "फ़ोन पर एक कोड आया है। वो कहती है बस पढ़ कर बता दो। इसमें कोई नुक़सान नहीं ना?",
        },
        options: [
          { text: { "en-IN": "Never read out an OTP, Nani. Not to anyone. Not even the bank.", "hi-IN": "OTP कभी मत बताना नानी। किसी को नहीं। बैंक को भी नहीं।" }, good: true },
          { text: { "en-IN": "Read the SMS — it probably says 'do not share'. Hang up.", "hi-IN": "SMS पढ़ो — उसमें लिखा होगा 'शेयर न करें'। फ़ोन काटो।" }, good: true },
          { text: { "en-IN": "If it's just for verification, it's fine.", "hi-IN": "अगर सिर्फ़ वेरिफ़िकेशन है तो ठीक है।" }, good: false },
        ],
        naniResists: {
          "en-IN": "The message says “do not share this code with anyone”. So I won't! Goodbye Priya.",
          "hi-IN": "मैसेज में लिखा है “यह कोड किसी को न बताएँ”। तो नहीं बताऊँगी! नमस्ते प्रिया।",
        },
        naniComplies: {
          "en-IN": "Let me put my glasses on… okay, it's four, seven…",
          "hi-IN": "चश्मा लगाती हूँ… हाँ, चार, सात…",
        },
      },
      {
        decision: {
          "en-IN": "Now she wants me to install some helper app and share my screen. My phone will get fixed?",
          "hi-IN": "अब कहती है कोई हेल्पर ऐप डालो और स्क्रीन शेयर करो। फ़ोन ठीक हो जाएगा?",
        },
        options: [
          { text: { "en-IN": "No! Screen sharing lets her see and control everything. Hang up.", "hi-IN": "नहीं! स्क्रीन शेयर से वो सब देख और चला सकती है। फ़ोन काटो।" }, good: true },
          { text: { "en-IN": "Never install apps because a caller asked. Let's check with the bank together.", "hi-IN": "कॉल करने वाले के कहने पर कभी ऐप मत डालो। हम साथ में बैंक से पूछेंगे।" }, good: true },
          { text: { "en-IN": "She's from the bank, she knows best.", "hi-IN": "वो बैंक से है, उसे पता होगा।" }, good: false },
        ],
        naniResists: {
          "en-IN": "My phone is for WhatsApp and Laddoo's photos only. No helper app. Bye!",
          "hi-IN": "मेरा फ़ोन सिर्फ़ WhatsApp और लड्डू की फ़ोटो के लिए है। कोई हेल्पर ऐप नहीं। बाय!",
        },
        naniComplies: {
          "en-IN": "Okay, it's installing… it's asking for permission to see my screen. I'll press allow.",
          "hi-IN": "अच्छा, इंस्टॉल हो रहा है… स्क्रीन देखने की इजाज़त माँग रहा है। Allow दबा देती हूँ।",
        },
      },
    ],
  },
  {
    id: "courier-customs",
    title: { "en-IN": "Your parcel is held at customs", "hi-IN": "आपका पार्सल कस्टम में रुका है" },
    blurb: {
      "en-IN": "“SwiftParcel” says a package for you is stuck and a customs fee must be paid now.",
      "hi-IN": "“SwiftParcel” कहता है आपका पैकेट अटका है और अभी कस्टम फ़ीस भरनी होगी।",
    },
    callerId: { "en-IN": "SwiftParcel Customer Care", "hi-IN": "SwiftParcel कस्टमर केयर" },
    persona: { displayName: "SwiftParcel agent", voice: { rate: 1.05, pitch: 1.0 } },
    fictionalOrgs: ["SwiftParcel"],
    stages: [
      {
        id: "intro",
        primaryTactic: "AUTHORITY",
        allowedExtraTactics: [],
        fallbackLines: {
          "en-IN": [
            "Hello, SwiftParcel customer care. Press nothing, an agent is already with you. Your international parcel has arrived.",
            "This is SwiftParcel, sir. There is a parcel from abroad registered on your mobile number.",
            "SwiftParcel calling regarding shipment number SP-88213 addressed to you.",
          ],
          "hi-IN": [
            "हेलो, SwiftParcel कस्टमर केयर। आपका विदेश से पार्सल आया है।",
            "SwiftParcel से बोल रहे हैं सर। आपके मोबाइल नंबर पर विदेश से एक पार्सल दर्ज है।",
            "SwiftParcel से शिपमेंट नंबर SP-88213 के बारे में कॉल है।",
          ],
        },
      },
      {
        id: "held",
        primaryTactic: "FEAR",
        allowedExtraTactics: ["AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "Customs has held it. I'm transferring you to the customs officer. — Customs here. Your parcel has undeclared items.",
            "If it's not cleared today, it will be destroyed and a penalty notice will come to your house.",
            "Officer speaking. Undeclared gold was found. This can become a legal case.",
          ],
          "hi-IN": [
            "कस्टम ने रोक लिया है। कस्टम अफ़सर से जोड़ता हूँ। — कस्टम से बोल रहे हैं। पार्सल में बिना घोषित सामान है।",
            "आज क्लियर नहीं हुआ तो नष्ट कर दिया जाएगा और घर पर पेनल्टी नोटिस आएगा।",
            "अफ़सर बोल रहा हूँ। बिना घोषित सोना मिला है। ये क़ानूनी मामला बन सकता है।",
          ],
        },
      },
      {
        id: "urgency",
        primaryTactic: "URGENCY",
        allowedExtraTactics: ["FEAR"],
        fallbackLines: {
          "en-IN": [
            "The clearance window closes in 20 minutes. After that it goes to the legal department.",
            "I can only hold it for you till the end of this call.",
            "Many people lose their parcel because they wait. Don't wait.",
          ],
          "hi-IN": [
            "क्लियरेंस 20 मिनट में बंद हो जाएगा। उसके बाद लीगल विभाग में जाएगा।",
            "मैं सिर्फ़ इस कॉल तक ही इसे रोक सकता हूँ।",
            "बहुत लोग इंतज़ार में पार्सल खो देते हैं। इंतज़ार मत कीजिए।",
          ],
        },
      },
      {
        id: "fee",
        primaryTactic: "MONEY_REQUEST",
        allowedExtraTactics: ["URGENCY"],
        fallbackLines: {
          "en-IN": [
            "Just pay the customs duty of ₹8,450 by UPI and the parcel is released today.",
            "Pay the clearance fee now, I'll send the payment request. Approve it with your PIN.",
            "It's a refundable fee, sir. You'll get it back after delivery.",
          ],
          "hi-IN": [
            "बस ₹8,450 कस्टम ड्यूटी UPI से भर दीजिए, पार्सल आज छूट जाएगा।",
            "अभी क्लियरेंस फ़ीस भरिए, मैं पेमेंट रिक्वेस्ट भेजता हूँ। PIN से अप्रूव कीजिए।",
            "ये वापसी वाली फ़ीस है सर। डिलीवरी के बाद वापस मिल जाएगी।",
          ],
        },
      },
    ],
    giveUpLines: {
      "en-IN": [
        "You'll check on the official app yourself? Er… the app is under maintenance… okay sir, bye.",
        "You aren't expecting any parcel? Oh. Wrong… wrong number then. Sorry sir.",
        "Fine, keep your parcel stuck. I mean— have a good day.",
      ],
      "hi-IN": [
        "आप ख़ुद ऑफ़िशियल ऐप पर देखेंगे? अरे… ऐप मेंटेनेंस में है… ठीक है सर, बाय।",
        "आपका कोई पार्सल आने वाला नहीं है? ओह। तो… रॉन्ग नंबर। सॉरी सर।",
        "ठीक है, पार्सल अटका रहने दीजिए। मेरा मतलब— शुभ दिन।",
      ],
    },
    difficultyRules: {
      easy: { givesUpAfterResistances: 2 },
      normal: { givesUpAfterResistances: 3 },
      hard: { givesUpAfterResistances: 4 },
    },
    oneRule: {
      "en-IN": "Hang up and check the parcel on the courier's official app yourself.",
      "hi-IN": "फ़ोन काटिए और कूरियर के ऑफ़िशियल ऐप पर ख़ुद पार्सल देखिए।",
    },
    sources: [
      { title: "National Cyber Crime Reporting Portal", url: "https://cybercrime.gov.in" },
      ...DIGITAL_ARREST_SRC.slice(1),
    ],
  },
  {
    id: "tech-refund",
    title: { "en-IN": "Your refund is ready", "hi-IN": "आपका रिफ़ंड तैयार है" },
    blurb: {
      "en-IN": "“Tech Support” says you're owed a refund — they just need to get into your phone.",
      "hi-IN": "“टेक सपोर्ट” कहता है आपका रिफ़ंड बनता है — बस आपके फ़ोन तक पहुँच चाहिए।",
    },
    callerId: { "en-IN": "Tech Support – Refunds", "hi-IN": "टेक सपोर्ट – रिफ़ंड" },
    persona: { displayName: "“Kevin”, Tech Support", voice: { rate: 1.1, pitch: 1.0 } },
    fictionalOrgs: ["Tech Support (unnamed)"],
    stages: [
      {
        id: "refund",
        primaryTactic: "TOO_GOOD",
        allowedExtraTactics: ["AUTHORITY"],
        fallbackLines: {
          "en-IN": [
            "Hello, this is Kevin from Tech Support. Good news! You are eligible for a refund of ₹4,999.",
            "Congratulations, your antivirus subscription was cancelled and we owe you ₹4,999.",
            "Hi, Kevin here. A refund is waiting in your name. I just need to process it with you.",
          ],
          "hi-IN": [
            "हेलो, टेक सपोर्ट से केविन। अच्छी ख़बर! आपको ₹4,999 का रिफ़ंड मिलेगा।",
            "बधाई हो, आपका एंटीवायरस सब्सक्रिप्शन रद्द हुआ और हमें आपको ₹4,999 लौटाने हैं।",
            "हाय, केविन बोल रहा हूँ। आपके नाम पर रिफ़ंड पड़ा है। बस आपके साथ प्रोसेस करना है।",
          ],
        },
      },
      {
        id: "urgency",
        primaryTactic: "URGENCY",
        allowedExtraTactics: ["TOO_GOOD"],
        fallbackLines: {
          "en-IN": [
            "But the refund expires today, so we have to do it right now.",
            "Our system closes in 15 minutes. After that the refund is cancelled forever.",
            "Quickly please, I have many customers waiting.",
          ],
          "hi-IN": [
            "पर रिफ़ंड आज ख़त्म हो रहा है, तो अभी करना होगा।",
            "हमारा सिस्टम 15 मिनट में बंद होगा। उसके बाद रिफ़ंड हमेशा के लिए रद्द।",
            "जल्दी कीजिए प्लीज़, बहुत ग्राहक इंतज़ार में हैं।",
          ],
        },
      },
      {
        id: "remote",
        primaryTactic: "REMOTE_ACCESS",
        allowedExtraTactics: ["URGENCY"],
        fallbackLines: {
          "en-IN": [
            "Please install our remote helper app and tell me the 9-digit code. I'll put the refund in for you.",
            "Share your screen with me so I can guide you. Don't worry about what you see.",
            "Open your banking app and keep the screen on. I will type the refund amount.",
          ],
          "hi-IN": [
            "हमारा रिमोट हेल्पर ऐप डाउनलोड कीजिए और 9 अंकों का कोड बताइए। मैं रिफ़ंड डाल दूँगा।",
            "अपनी स्क्रीन शेयर कीजिए ताकि मैं गाइड कर सकूँ। जो दिखे उसकी चिंता मत कीजिए।",
            "अपना बैंकिंग ऐप खोलिए और स्क्रीन चालू रखिए। मैं रिफ़ंड की रक़म टाइप करूँगा।",
          ],
        },
      },
      {
        id: "overpaid",
        primaryTactic: "MONEY_REQUEST",
        allowedExtraTactics: ["EMOTION", "URGENCY"],
        fallbackLines: {
          "en-IN": [
            "Oh no! I typed ₹49,990 by mistake instead of ₹4,999. You must send back the extra or I'll lose my job.",
            "Sir please, I have a family. Just return the extra ₹45,000 by UPI and we're done.",
            "My manager will fire me. Please send the overpaid amount back right now.",
          ],
          "hi-IN": [
            "अरे नहीं! ग़लती से ₹4,999 की जगह ₹49,990 डल गए। ज़्यादा वाले लौटा दीजिए वरना मेरी नौकरी जाएगी।",
            "सर प्लीज़, मेरा परिवार है। बस ज़्यादा वाले ₹45,000 UPI से लौटा दीजिए।",
            "मेरा मैनेजर मुझे निकाल देगा। प्लीज़ अभी ज़्यादा पैसे वापस भेजिए।",
          ],
        },
      },
    ],
    giveUpLines: {
      "en-IN": [
        "No app? No screen share? Then how will I… okay, keep your ₹4,999. Bye.",
        "You'll ask your son first? Sir, the son is not needed… hello? Okay.",
        "Fine. Refund cancelled. Very sad. For me.",
      ],
      "hi-IN": [
        "कोई ऐप नहीं? स्क्रीन शेयर नहीं? तो मैं कैसे… ठीक है, अपने ₹4,999 रखिए। बाय।",
        "बेटे से पूछेंगे? सर, बेटे की ज़रूरत नहीं… हेलो? ठीक है।",
        "ठीक है। रिफ़ंड रद्द। बहुत दुख की बात। मेरे लिए।",
      ],
    },
    difficultyRules: {
      easy: { givesUpAfterResistances: 2 },
      normal: { givesUpAfterResistances: 3 },
      hard: { givesUpAfterResistances: 4 },
    },
    oneRule: {
      "en-IN": "Never install apps or share your screen because a caller asked.",
      "hi-IN": "किसी कॉल करने वाले के कहने पर कभी ऐप डाउनलोड या स्क्रीन शेयर मत कीजिए।",
    },
    sources: [
      { title: "FTC — How to spot, avoid and report tech support scams", url: "https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams" },
    ],
  },
];

export const REAL_HELP = [
  { label: "National Cyber Crime Helpline", value: "1930", url: "tel:1930" },
  { label: "Report online", value: "cybercrime.gov.in", url: "https://cybercrime.gov.in" },
  { label: "Report a fraud call (Chakshu)", value: "sancharsaathi.gov.in", url: "https://sancharsaathi.gov.in" },
];

export function getPublicScenario(id: string): PublicScenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
