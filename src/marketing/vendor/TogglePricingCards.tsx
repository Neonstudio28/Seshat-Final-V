"use client";

import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";

const cn = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

import { Check } from "lucide-react";
import AnimatedContent from "./AnimatedContent";

/**
 * Toggle pricing cards built with Next.js, React,
 * TypeScript, and Tailwind CSS.
 *
 * Replace the plans, pricing, and discount values
 * with your own data.
 *
 * Need icons? Visit nexticons.in for free copy-paste icons.
 */
export type PricingPlan = {
  name: string;
  price: number;
  yearlyPrice?: number;
  popular?: boolean;
  features: string[];
  description?: string;
  unit?: string;
  artwork?: string;
  yearlyTotal?: number;
  action?: { label: string; href?: string; onClick?: () => void; disabled?: boolean };
};

export type TogglePricingCardsProps = Readonly<
  {
    defaultYearly?: boolean;
    hideToggle?: boolean;
    onYearlyChange?: (yearly: boolean) => void;

    monthlyLabel?: string;
    yearlyLabel?: string;

    discountLabel?: string;

    plans?: PricingPlan[];
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Toggle Pricing Cards component — styled with Tailwind CSS.
export const TogglePricingCards = forwardRef<
  HTMLDivElement,
  TogglePricingCardsProps
>(
  (
    {
      className,

      defaultYearly = false,
      hideToggle = false,
      onYearlyChange,

      monthlyLabel = "Monthly",
      yearlyLabel = "Yearly",

      discountLabel = "-20%",

      plans = [
        {
          name: "Starter",
          price: 0,
          yearlyPrice: 0,
          features: ["10 components", "Community support"],
        },
        {
          name: "Pro",
          price: 29,
          yearlyPrice: 24,
          popular: true,
          features: ["50+ components", "Priority support", "Custom themes"],
        },
        {
          name: "Team",
          price: 99,
          yearlyPrice: 79,
          features: ["Unlimited", "SSO", "Dedicated support"],
        },
      ],

      ...props
    },
    ref,
  ) => {
    const [yearly, setYearly] = useState(defaultYearly);

    return (
      <div
        ref={ref}
        data-slot="toggle-pricing-cards"
        className={cn("w-96 font-sans", className)}
        {...props}
      >
        {!hideToggle && <>{/* Billing Toggle */}
        <div
          data-slot="toggle-pricing-cards-switch"
          className="mb-4 flex items-center justify-center gap-3"
        >
          <span
            className={cn(
              "text-xs font-medium",
              !yearly ? "text-neutral-900" : "text-neutral-400",
            )}
          >
            {monthlyLabel}
          </span>

          <button
            type="button"
            role="switch"
            aria-label="Yearly billing"
            aria-checked={yearly}
            onClick={() => setYearly((prev) => { const next = !prev; onYearlyChange?.(next); return next; })}
            className="sh-billing-toggle"
          >
            <span className="sh-billing-thumb" aria-hidden="true" />
          </button>

          <span
            className={cn(
              "text-xs font-medium",
              yearly ? "text-neutral-900" : "text-neutral-400",
            )}
          >
            {yearlyLabel}

            <span className="ml-1 text-[10px] font-semibold text-emerald-600">
              {discountLabel}
            </span>
          </span>
        </div>

        </>}
        {/* Plans */}
        <AnimatedContent data-slot="toggle-pricing-cards-plans" className="flex gap-2" trigger={hideToggle ? "scroll" : "mount"} distance={18} duration={0.65} stagger={0.09}>
          {plans.map((plan) => {
            const price = yearly
              ? (plan.yearlyPrice ?? plan.price)
              : plan.price;

            return (
              <article key={plan.name} data-slot="toggle-pricing-cards-plan"
                className={cn("flex-1 rounded-xl border p-3 transition-all", plan.popular && "is-featured")}>
                {plan.artwork && <div className="sh-card-art"><img src={plan.artwork} alt="" decoding="async" /></div>}
                <div className="sh-card-heading">
                  <div className="sh-card-name"><h3>{plan.name}</h3>{plan.popular && <span>Recommended</span>}</div>
                  {plan.price >= 0 && <p className="sh-card-price"><strong>{"$" + price.toLocaleString("en-US", { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 })}</strong>{plan.price > 0 && <span> / {plan.unit === "year" ? "year" : "month"}</span>}</p>}
                  <p className="sh-card-description">{yearly && plan.yearlyTotal !== undefined ? "$" + plan.yearlyTotal.toLocaleString("en-US", { minimumFractionDigits: plan.yearlyTotal % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " billed yearly" : plan.description}</p>
                </div>
                <ul className="sh-card-features">
                  {plan.features.map(feature => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}
                </ul>
                {plan.action?.onClick ? <button className="sh-card-action" type="button" onClick={plan.action.onClick} disabled={plan.action.disabled}>{plan.action.label}<span aria-hidden="true">↗</span></button> : plan.action?.href && <a className="sh-card-action" href={plan.action.href}>{plan.action.label}<span aria-hidden="true">↗</span></a>}
              </article>
            );
          })}
        </AnimatedContent>
      </div>
    );
  },
);

TogglePricingCards.displayName = "TogglePricingCards";
