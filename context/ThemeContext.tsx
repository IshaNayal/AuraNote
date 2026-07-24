import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeColors = {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  iconBg: string;
  shadow: string;
};

export const lightTheme: ThemeColors = {
  background: "#FFF5F8",
  surface: "#FFFFFF",
  primary: "#B28DFF",
  secondary: "#FFB7B2",
  textPrimary: "#1A1A1A",
  textSecondary: "#6B5B6B",
  border: "#FCE7F3",
  iconBg: "#F5F3FF",
  shadow: "#FFD1DC",
};

export const darkTheme: ThemeColors = {
  background: "#1A0B14",
  surface: "#2A1625",
  primary: "#D8B4E2",
  secondary: "#FF8E9C",
  textPrimary: "#FDF2F8",
  textSecondary: "#F4B8E4",
  border: "#4A273F",
  iconBg: "#3A1C30",
  shadow: "#000000",
};

type ThemeContextType = {
  isDarkMode: boolean;
  theme: ThemeColors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  theme: lightTheme,
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const saved = await AsyncStorage.getItem('DARK_MODE');
        if (saved !== null) {
          setIsDarkMode(saved === 'true');
        }
      } catch (e) {
        console.error("Failed to load theme preference");
      } finally {
        setIsLoaded(true);
      }
    };
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    try {
      const newVal = !isDarkMode;
      setIsDarkMode(newVal);
      await AsyncStorage.setItem('DARK_MODE', newVal.toString());
    } catch (e) {
      console.error("Failed to save theme preference");
    }
  };

  if (!isLoaded) return null; // or a splash screen

  return (
    <ThemeContext.Provider value={{
      isDarkMode,
      theme: isDarkMode ? darkTheme : lightTheme,
      toggleTheme
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
