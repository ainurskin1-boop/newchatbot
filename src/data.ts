import { Treatment, Message } from "./types";

export const TREATMENTS: Treatment[] = [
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

// Quick suggestion chips that show up in the welcome screen
export const SUGGESTIONS = {
  EN: [
    "Book a Hydra Radiance Facial",
    "I have dry & sensitive skin, what facial is best?",
    "Do you have acne-prone treatments?",
    "Book for next Monday at 2 PM"
  ],
  BM: [
    "Tempah Hydra Radiance Facial",
    "Kulit saya kering & sensitif, facial mana sesuai?",
    "Adakah rawatan untuk jerawat?",
    "Tempah Isnin depan jam 2 PM"
  ]
};

// Initial welcome greetings
export const WELCOME_MESSAGES = {
  EN: "Welcome to AiNur. I am your skincare concierge. You can view our available treatments in the top left corner.\n\nHow can I assist you with your booking or treatment selection today?",
  BM: "Selamat datang ke AiNur. Saya pembantu peribadi penjagaan kulit anda. Anda boleh melihat rawatan kami yang tersedia di sudut kiri atas.\n\nBagaimanakah saya boleh membantu anda dengan tempahan rawatan muka atau pemilihan rawatan hari ini?"
};

// Precise Scenario simulation datasets matching the user screenshots exactly!
export interface Scenario {
  id: string;
  name: string;
  nameMs: string;
  description: string;
  language: "EN" | "BM";
  messages: { text: string; sender: "user" | "bot"; timeLabel: string }[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "scen-4-initial",
    name: "Scenario A: First Welcome Greeting",
    nameMs: "Senario A: Sapaan Pertama",
    description: "Welcome greeting - Clean, professional, and concise.",
    language: "EN",
    messages: [
      {
        text: "Welcome to AiNur. I am your skincare concierge.\n\nHow can I assist you with your booking or treatment selection today?",
        sender: "bot",
        timeLabel: "08:27 am"
      }
    ]
  },
  {
    id: "scen-3-malay-booking",
    name: "Scenario B: Booking Initializer (Malay)",
    nameMs: "Senario B: Mulakan Tempahan (BM)",
    description: "Request for booking details formatted in Bahasa Melayu.",
    language: "BM",
    messages: [
      {
        text: "Welcome to AiNur. I am your skincare concierge.\n\nHow can I assist you with your booking or treatment selection today?",
        sender: "bot",
        timeLabel: "08:27 am"
      },
      {
        text: "hi, i want to book facial",
        sender: "user",
        timeLabel: "08:27 am"
      },
      {
        text: "Selamat datang ke AiNur. Saya bersedia membantu menguruskan tempahan rawatan muka (facial) di butik kami.\n\nUntuk memudahkan tempahan, sila kongsikan butiran berikut:\n\n1. **Nama penuh anda**\n2. **Jenis rawatan facial** yang diingini (atau masalah kulit anda untuk cadangan rawatan)\n3. **Tarikh dan masa** pilihan anda\n4. **Nombor telefon** untuk pengesahan WhatsApp\n\nSaya akan segera menyemak kekosongan slot setelah menerima butiran ini. Terima kasih.",
        sender: "bot",
        timeLabel: "08:28 am"
      }
    ]
  },
  {
    id: "scen-2-english-booking",
    name: "Scenario C: Booking Initializer (English)",
    nameMs: "Senario C: Mulakan Tempahan (English)",
    description: "Request for booking details formatted in English.",
    language: "EN",
    messages: [
      {
        text: "To assist with your booking, please provide the following details:\n\n1. **Your Full Name**\n2. **Preferred Treatment** (or share your skin concerns for a recommendation)\n3. **Preferred Date and Time**\n4. **Mobile Number**\n\nOnce received, I will verify therapist availability and proceed with your request.",
        sender: "bot",
        timeLabel: "08:28 am"
      }
    ]
  },
  {
    id: "scen-1-details-clarify",
    name: "Scenario D: Clarifying Details (Nina)",
    nameMs: "Senario D: Memperjelas Butiran (Nina)",
    description: "A customer inputs her data and AiNur replies to clarify.",
    language: "EN",
    messages: [
      {
        text: "To assist with your booking, please provide the following details:\n\n1. **Your Full Name**\n2. **Preferred Treatment** (or share your skin concerns for a recommendation)\n3. **Preferred Date and Time**\n4. **Mobile Number**\n\nOnce received, I will verify therapist availability and proceed with your request.",
        sender: "bot",
        timeLabel: "08:28 am"
      },
      {
        text: "nina, 0900100100, monday 9pm",
        sender: "user",
        timeLabel: "08:29 am"
      },
      {
        text: "Thank you, Nina. I have noted your mobile number and facial booking request.\n\nTo ensure we arrange your visit correctly, please clarify these details:\n\n1. **Date Clarification:** As today is Monday, May 25th, would you like to book for **tonight at 9:00 PM** or next Monday, **June 1st**?\n2. **Skin Concerns:** Could you briefly share your skin type or concerns (e.g., dryness, sensitivity, or brightening) so our therapist can prepare accordingly?\n\nOnce confirmed, I will finalize your booking request immediately.",
        sender: "bot",
        timeLabel: "08:29 am"
      }
    ]
  }
];
