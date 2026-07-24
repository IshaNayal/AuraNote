# AuraNote Architecture & Structure

AuraNote uses a modular, feature-based architecture built on top of Expo Router. The project is organized to separate UI components, global state (Context), database interactions, and routing into distinct areas for clean maintainability.

## 📂 Project Structure

```text
AuraNote/
├── 📁 app/                    # 🚀 Expo Router File-Based Routing
│   ├── 📁 (tabs)/             # Bottom Tab Navigator Layout
│   │   ├── _layout.tsx        # Configures the bottom tabs and theme colors
│   │   ├── index.tsx          # Explore (Home) screen - stats and quick actions
│   │   ├── insights.tsx       # Daily Progress screen - heatmap and weekly planner
│   │   ├── notes.tsx          # Notes list screen - view and create notes
│   │   └── profile.tsx        # Profile screen - Dark Mode toggle & CV Builder
│   ├── 📁 note/
│   │   └── [id].tsx           # Rich Text Editor for editing/creating specific notes
│   ├── 📁 record/
│   │   └── index.tsx          # Voice Recording screen & ElevenLabs Transcription
│   └── 📁 onboarding/         
│       └── index.tsx          # Welcome / onboarding screens
│
├── 📁 components/             # 🧩 Reusable React Components
│   ├── CVBuilder.tsx          # Full CRUD interface for CV generation and PDF Export
│   ├── AnimatedGradient.tsx   # Reanimated gradient background component
│   └── ...                    # Other generic UI elements (Buttons, Cards, etc.)
│
├── 📁 context/                # 🌍 Global State Management
│   └── ThemeContext.tsx       # Manages Light/Dark mode state and provides the color palette globally
│
├── 📁 database/               # 💾 Local Data Persistence
│   ├── db.ts                  # Initializes Expo SQLite database and Drizzle ORM
│   └── schema.ts              # Defines table schemas (e.g., notes table with title, content, audioPath)
│
├── 📁 assets/                 # 🖼️ Static Assets
│   ├── fonts/                 # Custom fonts used in the app
│   └── images/                # Splash screens, app icons, and static images
│
├── ⚙️ Configuration Files
│   ├── app.json               # Expo config (Permissions for SQLite plugin, etc.)
│   ├── babel.config.js        # Babel config (includes reanimated plugin and inline-import)
│   ├── drizzle.config.ts      # Drizzle ORM configuration for schema migrations
│   ├── package.json           # Node dependencies (expo-print, etc.)
│   └── tsconfig.json          # TypeScript configuration
```

## 🏗️ Key Architectural Decisions

1. **Routing (`app/`)**: 
   We use **Expo Router** for intuitive file-based routing. The `(tabs)` group provides the core bottom navigation, while `/note/[id]` and `/record` act as full-screen modal/stack overlays.

2. **Theming (`context/ThemeContext.tsx`)**: 
   Themability is handled via React Context. The `ThemeContext` provides a unified `ThemeColors` object (either dark purple or light pink) that every screen subscribes to. Toggling the theme in `profile.tsx` instantly triggers a re-render across the entire app with the new color palette.

3. **Data Persistence (`database/`)**: 
   We use a local **Expo SQLite** database wrapped with **Drizzle ORM** for type-safe database queries. Audio files are saved to the device's internal `FileSystem`, and their URI paths are stored as strings inside the database alongside the text notes.

4. **Micro-Interactions**:
   We heavily utilize `react-native-reanimated` (`FadeInDown`, `springify()`) across all tabs to ensure elements render with a smooth, premium feel.

5. **Export & Generation (`CVBuilder.tsx`)**:
   Complex feature components are extracted from the main routing files into the `/components` folder to keep screens clean. The CV Builder manages its own complex local state (using `AsyncStorage`) and leverages `expo-print` to dynamically compile React state into a printable HTML template.