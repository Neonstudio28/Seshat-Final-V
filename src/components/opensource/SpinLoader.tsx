// Copied from Opensource UI SpinLoader (MIT), adapted from lucide to Reicons.
import { Loader } from "reicon-react";

export type SpinLoaderSize = "sm" | "md" | "lg";

const SIZE: Record<SpinLoaderSize, number> = { sm: 18, md: 24, lg: 32 };

export function SpinLoader({ size = "md", label = "Loading", className = "" }: { size?: SpinLoaderSize; label?: string; className?: string }) {
  return (
    <div data-slot="spin-loader" data-size={size} className={`osi-spin-loader ${className}`} role="status" aria-live="polite" aria-label={label}>
      <Loader size={SIZE[size]} strokeWidth={2} className="osi-spin-loader__icon" aria-hidden />
    </div>
  );
}
