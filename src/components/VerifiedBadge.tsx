import { cn } from "@/lib/utils";

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <img
      width="48"
      height="48"
      src="https://img.icons8.com/fluency/48/instagram-verification-badge.png"
      alt="instagram-verification-badge"
      className={cn("h-5 w-5", className)}
    />
  );
}
