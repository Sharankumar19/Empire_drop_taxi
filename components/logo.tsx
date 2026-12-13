import Image from "next/image";
import { cn } from "@/lib/utils";

const LOGO_SRC = "/images/empire-drop-taxi-logo.png";
const LOGO_WIDTH = 2112;
const LOGO_HEIGHT = 744;

export function Logo({
  className,
  compact = false,
  preload = false,
}: {
  className?: string;
  compact?: boolean;
  preload?: boolean;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt="Empire Drop Taxi"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      preload={preload}
      sizes="(max-width: 640px) 112px, (max-width: 1024px) 130px, 150px"
      className={cn(
        "w-auto object-contain",
        compact ? "h-8" : "h-9 sm:h-10 md:h-11",
        className
      )}
    />
  );
}
