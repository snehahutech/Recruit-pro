import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'default' | 'blue' | 'green' | 'purple' | 'dark' | 'red';

interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryLight: string;
  primaryDark: string;
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  colors: ThemeColors;
}

const themeColors: Record<Theme, ThemeColors> = {
  default: {
    primary: '#4F46E5', // indigo-600
    primaryHover: '#4338CA', // indigo-700
    primaryLight: '#EEF2FF', // indigo-50
    primaryDark: '#3730A3', // indigo-800
  },
  blue: {
    primary: '#2563EB', // blue-600
    primaryHover: '#1D4ED8', // blue-700
    primaryLight: '#EFF6FF', // blue-50
    primaryDark: '#1E40AF', // blue-800
  },
  green: {
    primary: '#16A34A', // green-600
    primaryHover: '#15803D', // green-700
    primaryLight: '#F0FDF4', // green-50
    primaryDark: '#166534', // green-800
  },
  purple: {
    primary: '#9333EA', // purple-600
    primaryHover: '#7E22CE', // purple-700
    primaryLight: '#FAF5FF', // purple-50
    primaryDark: '#6B21A8', // purple-800
  },
  dark: {
    primary: '#1F2937', // gray-800
    primaryHover: '#111827', // gray-900
    primaryLight: '#F3F4F6', // gray-100
    primaryDark: '#030712', // gray-950
  },
  red: {
    primary: '#DC2626', // red-600
    primaryHover: '#B91C1C', // red-700
    primaryLight: '#FEF2F2', // red-50
    primaryDark: '#991B1B', // red-800
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Load theme from localStorage on mount
    const saved = localStorage.getItem('recruitpro-theme');
    const validThemes: Theme[] = ['default', 'blue', 'green', 'purple', 'dark', 'red'];
    const savedTheme = saved as Theme;
    return validThemes.includes(savedTheme) ? savedTheme : 'default';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('recruitpro-theme', newTheme);
    // Ensure CSS variables are updated immediately
    const colors = themeColors[newTheme];
    const root = document.documentElement;
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-hover', colors.primaryHover);
    root.style.setProperty('--color-primary-light', colors.primaryLight);
    root.style.setProperty('--color-primary-dark', colors.primaryDark);
  };

  useEffect(() => {
    // Apply CSS variables for the current theme
    const root = document.documentElement;
    const colors = themeColors[theme];
    
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-hover', colors.primaryHover);
    root.style.setProperty('--color-primary-light', colors.primaryLight);
    root.style.setProperty('--color-primary-dark', colors.primaryDark);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors: themeColors[theme] }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
