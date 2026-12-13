// Copied from Opensource UI SoftPillButton (MIT), adapted from Tailwind to the local CSS system.
"use client";

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

export type SoftPillButtonVariant = "light" | "dark";
export type SoftPillButtonSize = "sm" | "md" | "lg";

export type SoftPillButtonProps = Readonly<
  {
    children: ReactNode;
    variant?: SoftPillButtonVariant;
    size?: SoftPillButtonSize;
  } & ComponentPropsWithoutRef<"button">
>;

export const SoftPillButton = forwardRef<HTMLButtonElement, SoftPillButtonProps>(
  ({ className, children, variant = "light", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      data-slot="soft-pill-button"
      data-variant={variant}
      data-size={size}
      className={`osi-soft-pill osi-soft-pill--${variant} osi-soft-pill--${size}${className ? ` ${className}` : ""}`}
      {...props}
    >
      {children}
    </button>
  ),
);

SoftPillButton.displayName = "SoftPillButton";
