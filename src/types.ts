export interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  timeLabel: string; // e.g. "08:27 am"
}

export interface Treatment {
  id: string;
  name: string;
  duration: string;
  price: string;
  description: string;
  description_ms: string;
}

export type Language = "EN" | "BM";

export interface BookingDetails {
  fullName?: string;
  treatment?: string;
  dateTime?: string;
  phone?: string;
}
