# Jan Sampark – आपकी योजना, आपके पास

A government scheme eligibility portal for Indian citizens.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
npm install
# or
pnpm install

# Start development server
npm run dev
# or
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🏗️ Build for Production

```bash
npm run build
# or
pnpm build
```

The output will be in the `dist/` folder.

## 📁 Project Structure

```
jan-sampark/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.mjs
├── tsconfig.json
└── src/
    ├── main.tsx              # App entry point
    ├── styles/
    │   └── index.css         # Global styles + Tailwind
    └── app/
        ├── App.tsx           # Root component (state routing)
        └── components/
            ├── FormPage.tsx       # Step 1: User profile form
            ├── ResultsPage.tsx    # Step 2: Matched schemes & NGOs
            ├── LoadingScreen.tsx  # Transition animation
            └── FloatingChatbot.tsx # Assistant chatbot widget
```

## 🎨 Tech Stack

- **React 18** + TypeScript
- **Vite** – build tool
- **Motion (Framer Motion)** – animations
- **Lucide React** – icons
- **Tailwind CSS** – utility classes
- **Sora** + **Noto Sans Devanagari** – fonts

## 🔧 Customization

- **Schemes data**: Edit `SCHEMES` array in `ResultsPage.tsx`
- **NGOs data**: Edit `NGOS` array in `ResultsPage.tsx`
- **Chatbot responses**: Edit `getBotResponse()` in `FloatingChatbot.tsx`
- **Form fields**: Edit constants at top of `FormPage.tsx`

## 📝 Notes

- The app uses `motion/react` (not `framer-motion`) as the import path
- All components use inline styles for portability (no shadcn/ui dependency)
- The floating chatbot appears on all pages
- Voice input UI is present but actual speech recognition requires Web Speech API integration
