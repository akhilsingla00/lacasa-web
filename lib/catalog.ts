/** Shared lists used by the admin and the website. */

export const UNLOCK_METHODS = [
  { value: "face", label: "3D face recognition" },
  { value: "fingerprint", label: "Fingerprint" },
  { value: "pin", label: "Password / PIN" },
  { value: "rfid", label: "RFID card" },
  { value: "wifi-app", label: "Wi-Fi mobile app" },
  { value: "bluetooth-app", label: "Bluetooth mobile app" },
  { value: "remote", label: "Remote unlocking" },
  { value: "otp", label: "One-time password" },
  { value: "video-call", label: "Video call (2-way)" },
  { value: "camera", label: "Built-in camera" },
  { value: "key", label: "Physical key" },
  { value: "usb", label: "USB emergency power" },
] as const;

export type UnlockMethod = (typeof UNLOCK_METHODS)[number]["value"];

export const unlockLabel = (v: string) => UNLOCK_METHODS.find((m) => m.value === v)?.label ?? v;

export const DOOR_TYPES = [
  { value: "wooden", label: "Wooden door" },
  { value: "metal", label: "Metal door" },
  { value: "glass", label: "Glass door" },
  { value: "sliding", label: "Sliding door" },
  { value: "hotel", label: "Hotel room" },
  { value: "interior", label: "Interior / cabin" },
] as const;

export const doorTypeLabel = (v: string) => DOOR_TYPES.find((m) => m.value === v)?.label ?? v;

export const CUSTOMER_TYPES = [
  { value: "homeowner", label: "Homeowner" },
  { value: "builder", label: "Builder / developer" },
  { value: "architect", label: "Architect / interior designer" },
  { value: "installer", label: "Installer / electrician" },
  { value: "dealer", label: "Dealer / retailer" },
  { value: "hotel", label: "Hotel / commercial" },
  { value: "other", label: "Other" },
] as const;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quoted", label: "Quoted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
] as const;

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
