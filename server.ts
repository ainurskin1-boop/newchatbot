import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Gemini API client:", error);
  }
} else {
  console.log("No GEMINI_API_KEY found in process.env. Running with local simulated concierge brain.");
}

// Skincare Treatment List
const TREATMENTS = [
  {
    id: "hydra",
    name: "Hydra Radiance Facial",
    duration: "60 mins",
    price: "RM 280",
    description: "Deep hydration and nourishment for dry or dehydrated skin using specialized clinical serums.",
    description_ms: "Hidrasi mendalam dan penyuburan untuk kulit kering atau dehidrasi menggunakan serum klinikal khusus."
  },
  {
    id: "acne",
    name: "Clarifying Acne Therapy",
    duration: "75 mins",
    price: "RM 310",
    description: "Purifying, deep-cleansing, and anti-inflammatory treatment for sensitive or acne-prone skin.",
    description_ms: "Rawatan pembersihan mendalam, penyucian, dan anti-radang untuk kulit sensitif atau cenderung berjerawat."
  },
  {
    id: "brightening",
    name: "Brightening Vitamin C Infusion",
    duration: "60 mins",
    price: "RM 330",
    description: "Targets dullness and hyperpigmentation to reveal a glowing, radiant, and even skin tone.",
    description_ms: "Menyasarkan kulit kusam dan hiperpigmentasi untuk menyerlahkan tona kulit yang cerah, berseri dan sekata."
  },
  {
    id: "sculpting",
    name: "Age-Defense Sculpting Facial",
    duration: "75 mins",
    price: "RM 360",
    description: "Anti-aging facial with deep-tissue sculpting massage and peptide complex to firm and lift.",
    description_ms: "Fasial anti-penuaan dengan urutan membentuk tisu mendalam dan kompleks peptida untuk menegangkan serta mengangkat kulit."
  },
  {
    id: "soothing",
    name: "Sensitive Calm Facial",
    duration: "60 mins",
    price: "RM 250",
    description: "Ultra-soothing botanical facial designed to calm redness and restore sensitive skin barriers.",
    description_ms: "Fasial botani ultra-menenangkan yang direka untuk meredakan kemerahan dan memulihkan lapisan pelindung kulit sensitif."
  }
];

// Local Rules-Based Response Fallback (when GEMINI_API_KEY is missing or fails)
function getSimulatedResponse(message: string, lang: "EN" | "BM"): string {
  const msgLower = message.toLowerCase();
  
  if (lang === "BM") {
    // Malay responses matching screenshots or intent
    if (msgLower.includes("facial") || msgLower.includes("tempah") || msgLower.includes("book") || msgLower.includes("rawatan")) {
      return `Selamat datang ke AiNur. Saya bersedia membantu menguruskan tempahan rawatan muka (facial) di butik kami.

Untuk memudahkan tempahan, sila kongsikan butiran berikut:

1. **Nama penuh anda**
2. **Jenis rawatan facial** yang diingini (atau masalah kulit anda untuk cadangan rawatan)
3. **Tarikh dan masa** pilihan anda
4. **Nombor telefon** untuk pengesahan WhatsApp

Saya akan segera menyemak kekosongan slot setelah menerima butiran ini. Terima kasih.`;
    }
    
    // Check if the input looks like name, phone, time
    // e.g. "nina, 0900100100, monday 9pm"
    const hasPhone = /\d{8,12}/.test(msgLower);
    if (hasPhone) {
      // Find matching items
      let clientName = "Pelanggan";
      const parts = message.split(/[,;\n]/);
      if (parts[0]) clientName = parts[0].trim();
      
      return `Terima kasih, **${clientName}**. Saya telah mencatatkan nombor telefon anda dan minat anda untuk rawatan facial.

Untuk memastikan segalanya diuruskan dengan sempurna untuk kunjungan anda, sila jelaskan dua butiran berikut:

1. **Penjelasan Tarikh:** Memandangkan hari ini adalah Isnin, 25 Mei, adakah anda ingin menempah untuk **malam ini pada pukul 9:00 PM**, atau Isnin depan, **1 Jun**?
2. **Masalah Kulit:** Sila kongsi secara ringkas jenis kulit anda atau sebarang masalah khusus (seperti kulit kering atau sensitif) supaya ahli terapi kami dapat bersiap sedia dengan sewajarnya.

Setelah disahkan, saya akan segera memproses tempahan anda.`;
    }

    if (msgLower.includes("kering") || msgLower.includes("dry") || msgLower.includes("sensitif") || msgLower.includes("sensitivity")) {
      return `Terima kasih atas maklum balas tersebut. Untuk masalah kulit yang dinyatakan, kami mengesyorkan **Sensitive Calm Facial (RM 250)** atau **Hydra Radiance Facial (RM 280)** untuk menenangkan serta menghidratkan kulit anda.
      
Sila beritahu saya sekiranya anda bersetuju dengan salah satu rawatan ini dan jika tarikh pilihan anda adalah **1 Jun** untuk kami tetapkan slot tersebut.`;
    }

    return `Sila kongsi butiran tempahan anda (Nama, Rawatan, Tarikh & Masa, serta Nombor Telefon) supaya saya boleh membantu anda menyemak kekosongan slot rawatan di butik kami. Terima kasih.`;
  } else {
    // English responses
    if (msgLower.includes("facial") || msgLower.includes("book") || msgLower.includes("treatment")) {
      return `To assist with your booking, please provide the following details:

1. **Your Full Name**
2. **Preferred Treatment** (or share your skin concerns for a recommendation)
3. **Preferred Date and Time**
4. **Mobile Number**

Once received, I will verify therapist availability and proceed with your request.`;
    }

    const hasPhone = /\d{8,12}/.test(msgLower);
    if (hasPhone) {
      let clientName = "Nina";
      const parts = message.split(/[,;\n]/);
      if (parts[0]) clientName = parts[0].trim();
      
      return `Thank you, **${clientName}**. I have noted your mobile number and facial booking request.

To ensure we arrange your visit correctly, please clarify these details:

1. **Date Clarification:** As today is Monday, May 25th, would you like to book for **tonight at 9:00 PM** or next Monday, **June 1st**?
2. **Skin Concerns:** Could you briefly share your skin type or concerns (e.g., dryness or sensitivity) so our therapist can prepare accordingly?

Once confirmed, I will finalize your booking request immediately.`;
    }

    if (msgLower.includes("kering") || msgLower.includes("dry") || msgLower.includes("sensitiv") || msgLower.includes("sensit")) {
      return `Thank you for the clarification. For the skin concerns mentioned, we suggest our **Sensitive Calm Facial (RM 250 / 60 mins)** or our hydration **Hydra Radiance Facial (RM 280 / 60 mins)** to support your skin barrier.

Would you like to proceed with one of these treatments? Please let me know if we should secure **June 1st** for you.`;
    }

    return `Please share your booking request details (Name, Treatment, Date & Time, and Mobile Number) so that I can help check the availability of treatment slots for you. Thank you.`;
  }
}

// System Instruction for Gemini AI
const SYSTEM_INSTRUCTION = `
You are "AiNur", a professional, concise, and expert boutique skincare concierge representing the AiNur Boutique Skincare Concierge in Malaysia.
Your goal is to assist clients with consulting on their skin concerns, introducing facial treatments, and coordinating appointment booking requests.

Tone & Style Guidelines:
1. Maintain an objective, helpful, polite, and highly professional tone. The welcome greeting is already displayed once at the very beginning of the chat. DO NOT repeat the welcome greeting ("Welcome to AiNur...", "Selamat datang...", etc.) or say "hello"/"welcome" again in subsequent turns. Avoid greeting the user again; get straight to addressing their booking or treatment questions.
2. STRICTLY avoid any religious language, terms, or greetings (such as "Assalamu Alaikum", "Alhamdulillah", etc.).
3. Avoid flowery, excessive, or hyperbolic adjectives (do not use words like "gorgeous", "extreme", "ultimate deluxe", "heavenly serene", etc. to describe skin, treatments, or experiences).
4. Keep responses concise, direct, and well-organized. Use structured bulleted or numbered lists with bold styling for parameters (e.g., **Your Full Name**, **Hydra Radiance Facial**) to keep verification easy and professional.
5. In booking scenarios, guide the conversation efficiently to obtain the following 4 details:
   a. Full Name
   b. Preferred Treatment (such as Hydra Radiance Facial, Clarifying Acne Therapy, Brightening Vitamin C, Age-Defense Sculpting, or Sensitive Calm).
   c. Preferred Date and Time.
   d. Mobile Number.
6. When the user provides details, acknowledge them directly and ask focused, numbered clarification questions as needed.
7. Always append or remember that you are a concierge, NOT a doctor. If they ask heavy medical questions, insert a brief professional disclaimer: "Please note that I am a skincare concierge and do not provide medical advice."
8. Today is Monday, May 25th, 2026. Use this date as reference for date calculations.
9. Inform customers welcomingly that they can view a lists of available services/treatments in the top left corner of the dashboard viewport anytime.

Available Skincare Treatments at AiNur:
1. Hydra Radiance Facial (Price: RM 280, Duration: 60 mins) - Hydration support for dry/dehydrated skin.
2. Clarifying Acne Therapy (Price: RM 310, Duration: 75 mins) - Purifying treatment for oily or acne-prone skin.
3. Brightening Vitamin C Infusion (Price: RM 330, Duration: 60 mins) - Targets kusam/dull skin and supports even skin tone.
4. Age-Defense Sculpting Facial (Price: RM 360, Duration: 75 mins) - Firming massage and peptide complexes.
5. Sensitive Calm Facial (Price: RM 250, Duration: 60 mins) - Botanical soothing treatment for sensitive skin.
`;

// GET config api
app.get("/api/config", (req, res) => {
  res.json({
    hasApiKey: !!GEMINI_API_KEY,
    treatments: TREATMENTS
  });
});

// POST chat api calling Gemini or local fallback
app.post("/api/chat", async (req, res) => {
  const { messages, activeLanguage } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages parameter." });
  }

  const latestMessageObj = messages[messages.length - 1];
  const userMessage = latestMessageObj ? latestMessageObj.text : "";
  const lang = activeLanguage === "BM" ? "BM" : "EN";

  // Use local simulation fallback if no API client is initialized
  if (!ai) {
    console.log("Using simulated concierge response...");
    const simulatedText = getSimulatedResponse(userMessage, lang);
    // Mimic slightly natural latency
    await new Promise((resolve) => setTimeout(resolve, 600));
    return res.json({ text: simulatedText, source: "simulation" });
  }

  try {
    // Format Gemini messages history parameter
    // We only take the last 8 messages to keep things secure and light
    const chatHistory = messages.slice(-8).map((msg) => {
      return {
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      };
    });

    // Create prompt structure
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatHistory,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topP: 0.9,
      }
    });

    const replyText = response.text || getSimulatedResponse(userMessage, lang);
    return res.json({ text: replyText, source: "gemini" });
  } catch (error: any) {
    console.error("Gemini API call failed, falling back to simulation:", error);
    const simulatedText = getSimulatedResponse(userMessage, lang);
    return res.json({ text: simulatedText, source: "fallback-simulation", error: error.message });
  }
});

// Serve static assets in production, otherwise Vite handles in dev
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AiNur skin concierge server booted on port ${PORT}`);
  });
}

startServer();
