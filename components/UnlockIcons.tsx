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
    <ul className="flex flex-wrap items-center gap-1" aria-label="Ways to unlock">
      {shown.map((m) => (
        <li
          key={m}
          title={unlockLabel(m)}
          className={`grid size-7 place-items-center ${dark ? "text-white/80" : "text-charcoal"}`}
        >
          <UnlockIcon method={m} className="size-[18px]" />
          <span className="sr-only">{unlockLabel(m)}</span>
        </li>
      ))}
      {limit && methods.length > limit ? (
        <li className={`grid h-7 place-items-center px-1 text-xs ${dark ? "text-mist" : "text-smoke"}`}>+{methods.length - limit}</li>
      ) : null}
    </ul>
  );
}
