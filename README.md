# Jan Sampark – आपकी योजना, आपके पास

A government scheme eligibility portal for Indian citizens.

##  Quick Start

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

##  Build for Production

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



