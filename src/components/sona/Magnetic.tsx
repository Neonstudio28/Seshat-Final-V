/* oxlint-disable react/set-state-in-effect -- Vendored upstream Sona UI source. */
// Copied from Sona UI magnetic-button (MIT), adapted only for the local class utility.
"use client";

import { motion, type SpringOptions, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

const SPRING_CONFIG = { stiffness: 30, damping: 6, mass: 0.6 };

export interface MagneticProps {
  children: ReactNode;
  magneticIntensity?: number;
  magneticRange?: number;
  interactionArea?: "self" | "parent";
  springConfig?: SpringOptions;
  className?: string;
}

export default function Magnetic({
  children,
  magneticIntensity = 0.6,
  magneticRange = 100,
  interactionArea = "self",
  springConfig = SPRING_CONFIG,
  className = "",
}: MagneticProps) {
  const [isMouseHovered, setMouseHovered] = useState(false);
  const magneticRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const motionX = useMotionValue(0);
  const motionY = useMotionValue(0);
  const springMotionX = useSpring(motionX, springConfig);
  const springMotionY = useSpring(motionY, springConfig);
  const resolvedRange = Math.max(1, magneticRange);

  useEffect(() => {
    if (!isMouseHovered || shouldReduceMotion) return;
    const calculateMouseDistance = (event: MouseEvent) => {
      if (!hoveredRef.current || !magneticRef.current) {
        motionX.set(0);
        motionY.set(0);
        return;
      }
      const rect = magneticRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distanceX = event.clientX - centerX;
      const distanceY = event.clientY - centerY;
      const absoluteDistance = Math.sqrt(distanceX ** 2 + distanceY ** 2);
      if (absoluteDistance <= resolvedRange) {
        const scale = 1 - absoluteDistance / resolvedRange;
        motionX.set(distanceX * magneticIntensity * scale);
        motionY.set(distanceY * magneticIntensity * scale);
      } else {
        motionX.set(0);
        motionY.set(0);
      }
    };
    document.addEventListener("mousemove", calculateMouseDistance);
    return () => {
      document.removeEventListener("mousemove", calculateMouseDistance);
      motionX.set(0);
      motionY.set(0);
    };
  }, [isMouseHovered, shouldReduceMotion, magneticIntensity, resolvedRange, motionX, motionY]);

  useEffect(() => {
    if (shouldReduceMotion) {
      setMouseHovered(false);
      motionX.set(0);
      motionY.set(0);
    }
  }, [motionX, motionY, shouldReduceMotion]);

  useEffect(() => {
    if (interactionArea === "parent" && magneticRef.current?.parentElement) {
      const parentElement = magneticRef.current.parentElement;
      const handleParentMouseEnter = () => {
        hoveredRef.current = true;
        setMouseHovered(true);
      };
      const handleParentMouseLeave = () => {
        hoveredRef.current = false;
        setMouseHovered(false);
        motionX.set(0);
        motionY.set(0);
      };
      parentElement.addEventListener("mouseenter", handleParentMouseEnter);
      parentElement.addEventListener("mouseleave", handleParentMouseLeave);
      return () => {
        parentElement.removeEventListener("mouseenter", handleParentMouseEnter);
        parentElement.removeEventListener("mouseleave", handleParentMouseLeave);
      };
    }
  }, [interactionArea, motionX, motionY]);

  const handleMouseEnter = () => {
    if (interactionArea === "self") {
      hoveredRef.current = true;
      setMouseHovered(true);
    }
  };
  const handleMouseLeave = () => {
    if (interactionArea === "self") {
      hoveredRef.current = false;
      setMouseHovered(false);
      motionX.set(0);
      motionY.set(0);
    }
  };

  return (
    <motion.div
      ref={magneticRef}
      onMouseEnter={interactionArea === "self" ? handleMouseEnter : undefined}
      onMouseLeave={interactionArea === "self" ? handleMouseLeave : undefined}
      style={{ x: springMotionX, y: springMotionY }}
      role="presentation"
      className={className}
    >
      {children}
    </motion.div>
  );
}
