import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Typography - Montserrat for headings, Inter for body
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-montserrat)", "Montserrat", "system-ui", "sans-serif"],
      },

      colors: {
        // Brand Colors - Primary (Vibrant Cyan)
        // Base: #33AEFF (hsl(204, 100%, 60%))
        primary: {
          50: "hsl(204, 100%, 97%)",   // Almost white with cyan tint
          100: "hsl(204, 95%, 92%)",    // Very light cyan
          200: "hsl(204, 90%, 82%)",    // Light cyan
          300: "hsl(204, 85%, 70%)",    // Medium-light cyan
          400: "hsl(204, 90%, 64%)",    // Light-medium cyan
          500: "hsl(204, 100%, 60%)",   // Base - #33AEFF (Primary brand color)
          600: "hsl(204, 85%, 48%)",    // Medium cyan (good for text on white)
          700: "hsl(204, 75%, 38%)",    // Dark cyan (high contrast)
          800: "hsl(204, 70%, 28%)",    // Darker cyan
          900: "hsl(204, 65%, 18%)",    // Very dark cyan
          950: "hsl(204, 60%, 10%)",    // Almost black with cyan tint
          DEFAULT: "hsl(204, 100%, 60%)", // Default to 500
          foreground: "hsl(0, 0%, 100%)", // White text on primary
        },

        // Brand Colors - Secondary (Brilliant Violet)
        // Base: #8A2DFF (hsl(267, 100%, 59%))
        secondary: {
          50: "hsl(267, 100%, 97%)",   // Almost white with violet tint
          100: "hsl(267, 95%, 92%)",    // Very light violet
          200: "hsl(267, 90%, 82%)",    // Light violet
          300: "hsl(267, 85%, 70%)",    // Medium-light violet
          400: "hsl(267, 90%, 64%)",    // Light-medium violet
          500: "hsl(267, 100%, 59%)",   // Base - #8A2DFF (Secondary brand color)
          600: "hsl(267, 85%, 48%)",    // Medium violet
          700: "hsl(267, 75%, 38%)",    // Dark violet
          800: "hsl(267, 70%, 28%)",    // Darker violet
          900: "hsl(267, 65%, 18%)",    // Very dark violet
          950: "hsl(267, 60%, 10%)",    // Almost black with violet tint
          DEFAULT: "hsl(267, 100%, 59%)", // Default to 500
          foreground: "hsl(0, 0%, 100%)", // White text on secondary
        },

        // Brand backgrounds from the videos, used only in brand sections
        // (landing, auth, public event page, empty states) and dark mode
        brand: {
          night: "hsl(229, 51%, 8%)",   // #0A0E1F - main dark background
          navy: "hsl(233, 49%, 17%)",   // #161B40 - gradient center, cards, surfaces
        },

        // Neutral/Gray Scale (with cool tint to harmonize with brand)
        neutral: {
          50: "hsl(210, 20%, 98%)",    // Almost white
          100: "hsl(210, 15%, 95%)",    // Very light gray
          200: "hsl(210, 12%, 88%)",    // Light gray
          300: "hsl(210, 10%, 78%)",    // Medium-light gray
          400: "hsl(210, 8%, 60%)",     // Medium gray
          500: "hsl(210, 7%, 46%)",     // Base gray
          600: "hsl(210, 8%, 38%)",     // Dark gray
          700: "hsl(210, 10%, 28%)",    // Darker gray
          800: "hsl(210, 12%, 18%)",    // Very dark gray
          900: "hsl(210, 15%, 10%)",    // Almost black
          950: "hsl(210, 18%, 6%)",     // Near black
        },

        // Semantic Colors - Success (Green)
        success: {
          50: "hsl(142, 76%, 96%)",
          100: "hsl(142, 72%, 90%)",
          200: "hsl(142, 68%, 80%)",
          300: "hsl(142, 65%, 65%)",
          400: "hsl(142, 62%, 52%)",
          500: "hsl(142, 71%, 45%)",    // Base success green
          600: "hsl(142, 76%, 36%)",
          700: "hsl(142, 72%, 29%)",
          800: "hsl(142, 64%, 24%)",
          900: "hsl(142, 61%, 20%)",
          950: "hsl(142, 80%, 10%)",
          DEFAULT: "hsl(142, 71%, 45%)",
          foreground: "hsl(0, 0%, 100%)",
        },

        // Semantic Colors - Error (Red)
        error: {
          50: "hsl(0, 86%, 97%)",
          100: "hsl(0, 82%, 93%)",
          200: "hsl(0, 78%, 86%)",
          300: "hsl(0, 75%, 75%)",
          400: "hsl(0, 72%, 63%)",
          500: "hsl(0, 84%, 60%)",      // Base error red
          600: "hsl(0, 72%, 51%)",
          700: "hsl(0, 74%, 42%)",
          800: "hsl(0, 70%, 35%)",
          900: "hsl(0, 63%, 31%)",
          950: "hsl(0, 75%, 15%)",
          DEFAULT: "hsl(0, 84%, 60%)",
          foreground: "hsl(0, 0%, 100%)",
        },

        // Semantic Colors - Warning (Amber)
        warning: {
          50: "hsl(38, 92%, 95%)",
          100: "hsl(38, 88%, 88%)",
          200: "hsl(38, 84%, 76%)",
          300: "hsl(38, 80%, 64%)",
          400: "hsl(38, 76%, 54%)",
          500: "hsl(38, 92%, 50%)",     // Base warning amber
          600: "hsl(38, 88%, 42%)",
          700: "hsl(38, 84%, 35%)",
          800: "hsl(38, 78%, 29%)",
          900: "hsl(38, 72%, 24%)",
          950: "hsl(38, 80%, 12%)",
          DEFAULT: "hsl(38, 92%, 50%)",
          foreground: "hsl(0, 0%, 100%)",
        },

        // Semantic Colors - Info (Blue, distinct from primary cyan)
        info: {
          50: "hsl(214, 100%, 97%)",
          100: "hsl(214, 95%, 93%)",
          200: "hsl(214, 90%, 85%)",
          300: "hsl(214, 85%, 73%)",
          400: "hsl(214, 80%, 63%)",
          500: "hsl(214, 92%, 55%)",    // Base info blue
          600: "hsl(214, 88%, 46%)",
          700: "hsl(214, 84%, 38%)",
          800: "hsl(214, 78%, 31%)",
          900: "hsl(214, 72%, 26%)",
          950: "hsl(214, 80%, 13%)",
          DEFAULT: "hsl(214, 92%, 55%)",
          foreground: "hsl(0, 0%, 100%)",
        },

        // Status-Specific Colors for Bookings/Events
        status: {
          draft: {
            bg: "hsl(210, 8%, 60%)",      // neutral-400
            text: "hsl(0, 0%, 100%)",
            border: "hsl(210, 7%, 46%)",  // neutral-500
          },
          pending: {
            bg: "hsl(38, 92%, 50%)",      // warning-500
            text: "hsl(0, 0%, 100%)",
            border: "hsl(38, 88%, 42%)",  // warning-600
          },
          approved: {
            bg: "hsl(142, 71%, 45%)",     // success-500
            text: "hsl(0, 0%, 100%)",
            border: "hsl(142, 76%, 36%)", // success-600
          },
          rejected: {
            bg: "hsl(0, 84%, 60%)",       // error-500
            text: "hsl(0, 0%, 100%)",
            border: "hsl(0, 72%, 51%)",   // error-600
          },
          confirmed: {
            bg: "hsl(204, 85%, 48%)",     // primary-600
            text: "hsl(0, 0%, 100%)",
            border: "hsl(204, 75%, 38%)", // primary-700
          },
          completed: {
            bg: "hsl(142, 76%, 36%)",     // success-600 (darker)
            text: "hsl(0, 0%, 100%)",
            border: "hsl(142, 72%, 29%)", // success-700
          },
          cancelled: {
            bg: "hsl(0, 72%, 51%)",       // error-600
            text: "hsl(0, 0%, 100%)",
            border: "hsl(0, 74%, 42%)",   // error-700
          },
        },

        // shadcn/ui compatibility
        background: "hsl(0, 0%, 100%)",
        foreground: "hsl(210, 12%, 18%)",  // neutral-800
        card: {
          DEFAULT: "hsl(0, 0%, 100%)",
          foreground: "hsl(210, 12%, 18%)",
        },
        popover: {
          DEFAULT: "hsl(0, 0%, 100%)",
          foreground: "hsl(210, 12%, 18%)",
        },
        muted: {
          DEFAULT: "hsl(210, 15%, 95%)",   // neutral-100
          foreground: "hsl(210, 8%, 38%)", // neutral-600
        },
        accent: {
          DEFAULT: "hsl(267, 100%, 59%)",  // secondary-500
          foreground: "hsl(0, 0%, 100%)",
        },
        destructive: {
          DEFAULT: "hsl(0, 84%, 60%)",     // error-500
          foreground: "hsl(0, 0%, 100%)",
        },
        border: "hsl(210, 12%, 88%)",      // neutral-200
        input: "hsl(210, 12%, 88%)",       // neutral-200
        ring: "hsl(204, 100%, 60%)",       // primary-500
      },

      // Border Radius - Minimalist but approachable
      borderRadius: {
        lg: "0.75rem",      // 12px - cards, modals
        md: "0.5rem",       // 8px - buttons, inputs
        sm: "0.375rem",     // 6px - badges, small elements
      },

      // Box Shadows - Subtle and professional
      boxShadow: {
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
        inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
      },

      // Grid columns extension
      gridTemplateColumns: {
        "13": "repeat(13, minmax(0, 1fr))",
      },

      // Animation - Smooth and professional
      transitionDuration: {
        DEFAULT: "200ms",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
    keyframes: {
      shimmer: {
        "100%": {
          transform: "translateX(100%)",
        },
      },
      "fade-in": {
        "0%": {
          opacity: "0",
        },
        "100%": {
          opacity: "1",
        },
      },
      "fade-out": {
        "0%": {
          opacity: "1",
        },
        "100%": {
          opacity: "0",
        },
      },
      "slide-in-from-top": {
        "0%": {
          transform: "translateY(-100%)",
        },
        "100%": {
          transform: "translateY(0)",
        },
      },
      "slide-in-from-bottom": {
        "0%": {
          transform: "translateY(100%)",
        },
        "100%": {
          transform: "translateY(0)",
        },
      },
      "accordion-down": {
        from: { height: "0" },
        to: { height: "var(--radix-accordion-content-height)" },
      },
      "accordion-up": {
        from: { height: "var(--radix-accordion-content-height)" },
        to: { height: "0" },
      },
    },
    animation: {
      shimmer: "shimmer 2s infinite",
      "fade-in": "fade-in 200ms ease-in-out",
      "fade-out": "fade-out 200ms ease-in-out",
      "slide-in-from-top": "slide-in-from-top 200ms ease-out",
      "slide-in-from-bottom": "slide-in-from-bottom 200ms ease-out",
      "accordion-down": "accordion-down 0.2s ease-out",
      "accordion-up": "accordion-up 0.2s ease-out",
    },
  },
  plugins: [forms, animate],
};

export default config;
