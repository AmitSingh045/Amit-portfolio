"use client";

import React from "react";
import { ShaderThemeProvider } from "@/providers/ShaderThemeProvider";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import { ToastProvider } from "@/providers/ToastProvider";
import ShaderBackground from "@/components/canvas/ShaderBackground";
import MagneticCursor from "@/components/ui/MagneticCursor";
import Navbar from "@/components/ui/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import NodeWorkflowSection from "@/components/sections/NodeWorkflowSection";
import BentoShowcaseSection from "@/components/sections/BentoShowcaseSection";
import FooterSection from "@/components/sections/FooterSection";

export default function HomePage() {
  return (
    <ShaderThemeProvider>
      <ToastProvider>
        <SmoothScrollProvider>
          {/* Fixed WebGL GLSL Simplex-Noise Mesh Gradient Engine */}
          <ShaderBackground />

          {/* Subtle Tactile Film-Grain Overlay (opacity: 0.04) */}
          <div className="film-grain-overlay" aria-hidden="true" />

          {/* Custom Mix-Blend Magnetic Cursor */}
          <MagneticCursor />

          {/* Floating Glassmorphic HUD Navigation */}
          <Navbar />

          {/* Main Scrollable Application Shell */}
          <main className="app-shell">
            <HeroSection />
            <NodeWorkflowSection />
            <BentoShowcaseSection />
            <FooterSection />
          </main>
        </SmoothScrollProvider>
      </ToastProvider>
    </ShaderThemeProvider>
  );
}
