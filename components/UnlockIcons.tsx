import { Bluetooth, Camera, CreditCard, Fingerprint, Hash, KeyRound, MessageSquareMore, ScanFace, Smartphone, Usb, Video, Wifi } from "lucide-react";
import { unlockLabel } from "@/lib/catalog";

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  face: ScanFace,
  fingerprint: Fingerprint,
  pin: Hash,
  rfid: CreditCard,
  "wifi-app": Wifi,
  "bluetooth-app": Bluetooth,
  remote: Smartphone,
  otp: MessageSquareMore,
  "video-call": Video,
  camera: Camera,
  key: KeyRound,
  usb: Usb,
};

export function UnlockIcon({ method, className = "size-5" }: { method: string; className?: string }) {
  const Icon = ICONS[method] ?? KeyRound;
  return <Icon className={className} strokeWidth={1.4} />;
}

export function UnlockIcons({ methods, limit, dark = false }: { methods?: string[] | null; limit?: number; dark?: boolean }) {
  if (!methods?.length) return null;
  const shown = limit ? methods.slice(0, limit) : methods;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Ways to unlock">
      {shown.map((m) => (
        <li
          key={m}
          title={unlockLabel(m)}
          className={`grid size-8 place-items-center rounded-full ${dark ? "bg-white/8 text-stone ring-1 ring-white/10" : "bg-stone text-charcoal ring-1 ring-line"}`}
        >
          <UnlockIcon method={m} className="size-4" />
          <span className="sr-only">{unlockLabel(m)}</span>
        </li>
      ))}
      {limit && methods.length > limit ? (
        <li className={`grid h-8 place-items-center rounded-full px-2.5 text-xs ${dark ? "text-mist" : "text-smoke"}`}>+{methods.length - limit}</li>
      ) : null}
    </ul>
  );
}
