# AuraNote 🌸

AuraNote is a beautiful, highly-interactive, aesthetic personal productivity and note-taking application built with Expo and React Native. It combines advanced rich text editing, voice-to-text transcription, AI-powered smart features, daily task tracking, a curated tech feed, and a built-in professional CV generator—all wrapped in a stunning, fully-customizable light and dark theme.

## 🌟 Key Features

### 1. Beautiful Theming & Dark Mode 🌙
- **Global Theme Engine**: A seamless, instant toggle between a soft, elegant light pink theme and a deep, sleek dark purple aesthetic.
- **Micro-Animations**: Uses `react-native-reanimated` for silky smooth transitions, fade-ins, and spring animations across all screens.

### 2. Dashboard & Starred Notes ⭐
- **Quick Access**: The home tab gives you an instant view of all your starred (pinned) notes and a quick-record floating action button to jump straight into voice capture.

### 3. Advanced Notes & Voice Transcription 🎙️
- **Rich Text Editor**: Create and format beautiful notes with bold, italics, underlines, and lists using an embedded rich-text editor.
- **Floating Draggable Toolbar**: A completely custom, draggable formatting toolbar that smartly snaps to horizontal or vertical orientations depending on where you drag it on the screen!
- **Voice-to-Text Integration**: Tap the microphone to record your thoughts. AuraNote securely processes the audio and uses the **ElevenLabs API** to perfectly transcribe your speech directly into the text editor.
- **Local Database**: All your notes and audio recordings are safely saved on your device using a robust local SQLite database managed by Drizzle ORM.

### 4. AI-Powered Smart Notes 🧠
- **✨ AI Enhance**: Powered by **Google Gemini 1.5 Flash**, tap the AI button inside any note to instantly analyze your text or voice transcript.
- **Smart Generation**: The AI automatically generates a catchy title, writes a concise summary, classifies the note into a category (e.g., Idea, Meeting, Todo), and extracts a bulleted list of actionable tasks directly into your note UI.
- **Free & BYOK**: Set your own API key via environment variables to keep server costs at $0.

### 5. Daily Progress & Weekly Planning 📅
- **Interactive Weekly Plan**: Plan out your major tasks for each day of the week directly from the insights screen.
- **Contribution Heatmap**: A GitHub-style interactive heatmap. Tap today's task to instantly mark it complete and watch the heatmap square light up in a deep, satisfying purple. (Includes a handy tap-to-undo feature!).
- **Stats Dashboard**: Track your total notes, tasks, categories, and recording time.

### 6. Explore Tech & AI 🌐
- **Curated Feed**: An integrated feed pulling the latest articles on Technology and Artificial Intelligence directly from the Dev.to API so you can stay up to date.

### 7. Professional CV Builder 📄
- **Full CRUD Editor**: An extensive built-in editor that allows you to manage your entire professional profile (Education, Projects, Skills, Leadership).
- **Live Preview Modal**: A built-in native WebView that lets you preview the exact HTML/CSS of your CV before exporting. All contact links are smart-linked to open directly in your phone's native apps.
- **Export to PDF**: With one tap, AuraNote perfectly translates your data into a professionally styled HTML document and generates a PDF, instantly opening the native share sheet.

## 🚀 Tech Stack

- **Framework**: React Native & Expo (Expo Router for navigation)
- **Styling & Animation**: React Native Reanimated
- **Database**: SQLite & Drizzle ORM
- **State & Storage**: AsyncStorage & React Context (ThemeContext)
- **PDF Generation**: `expo-print` & `expo-sharing`
- **APIs**: ElevenLabs (Speech-to-Text), Google Gemini (AI Intelligence), Dev.to API

## 🛠️ Getting Started

1. Set up your environment variables:
   Create a `.env` file in the root directory and add your API keys:
   ```env
   EXPO_PUBLIC_ELEVENLABS_API_KEY=your_elevenlabs_key_here
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key_here
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npx expo start
   ```
4. Open the app on your phone using the **Expo Go** app, or press `a` for Android Emulator / `i` for iOS Simulator.
