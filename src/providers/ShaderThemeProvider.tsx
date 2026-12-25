"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

export interface ShaderPalette {
  id: string;
  label: string;
  color1: string;
  color2: string;
  color3: string;
}

export const DEFAULT_SHADER_PALETTE: ShaderPalette = {
  id: "default",
  label: "OBS_INDIGO // V2.6",
  color1: "#2A1458",
  color2: "#5E43F3",
  color3: "#00E5FF",
};

interface ShaderThemeContextValue {
  palette: ShaderPalette;
  setPalette: (next: ShaderPalette) => void;
  resetPalette: () => void;
  scrollProgressRef: React.MutableRefObject<number>;
}

const ShaderThemeContext = createContext<ShaderThemeContextValue | null>(null);

export function ShaderThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [palette, setPaletteState] = useState<ShaderPalette>(
    DEFAULT_SHADER_PALETTE
  );
  const scrollProgressRef = useRef<number>(0);

  const setPalette = useCallback((next: ShaderPalette) => {
    setPaletteState(next);
  }, []);

  const resetPalette = useCallback(() => {
    setPaletteState(DEFAULT_SHADER_PALETTE);
  }, []);

  const value = useMemo(
    () => ({
      palette,
      setPalette,
      resetPalette,
      scrollProgressRef,
    }),
    [palette, setPalette, resetPalette]
  );

  return (
    <ShaderThemeContext.Provider value={value}>
      {children}
    </ShaderThemeContext.Provider>
  );
}

export function useShaderTheme() {
  const ctx = useContext(ShaderThemeContext);
  if (!ctx) {
    throw new Error("useShaderTheme must be used within a ShaderThemeProvider");
  }
  return ctx;
}
