# Pulse Reel (BrightFrames-org)

Pulse Reel is a production-ready, scroll-based photo and video feed web application built with **Next.js**. It features a modern, fluid, native-like user experience that bridges the gap between web and mobile applications.

## 🚀 Key Features

- **Fluid & Native-Like Animations**: Leveraging **Framer Motion**, the application features spring physics, shared element transitions, and gesture-based interactions (such as the swipe-to-dismiss comments bottom sheet).
- **Local File Uploads**: Users can upload photos and videos directly. The application uses a robust Next.js API route (`/api/upload`) to parse `FormData` and securely save media to the local filesystem (`public/uploads/`).
- **Interactive Commenting System**: A real-time, interactive comments section managed globally via Zustand. The UI uses an animated bottom sheet to elegantly present comments on mobile and desktop without interrupting the scroll flow.
- **Progressive Web App (PWA) Ready**: Fully configured with a dynamic `manifest.ts` and Apple Web App meta tags. You can "Add to Home Screen" on iOS and Android devices, granting a standalone, full-screen native app experience complete with custom icons and theme colors.
- **Modular & Scalable Architecture**: Built using a feature-first architectural pattern. Each domain (e.g., `feed`) encapsulates its own components, data mocks, Zod schemas, Zustand stores, and types, making the codebase highly scalable and maintainable.
- **Modern UI**: Designed with an ultra-premium dark aesthetic using **Tailwind CSS**, **Shadcn UI**, and modern web design principles (glassmorphism, subtle gradients, and typography via Google Geist fonts).

## 📸 Screenshots

<div align="center">
  <img src="src/image.png" width="800" alt="Home Feed Desktop" />
  <br />
  <div style="display: flex; justify-content: center; gap: 10px; margin-top: 20px;">
    <img src="src/image-1.png" width="260" alt="Mobile View 1" />
    <img src="src/image-2.png" width="260" alt="Mobile View 2" />
    <img src="src/image-3.png" width="260" alt="Mobile View 3" />
  </div>
</div>

## 🛠 Tech Stack

- **Framework**: Next.js 16+ (App Router)
- **Styling**: Tailwind CSS & Vanilla CSS modules
- **Components**: Shadcn UI & Radix Primitives
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Data Validation**: Zod
- **Icons**: Lucide React

## 📂 Project Structure

```txt
src/
  app/                 Next.js routes, API routes (/api/upload), layouts, and PWA manifest
  components/ui/       Shared shadcn UI primitives used across features
  components/theme/    App-wide theme controls
  features/
    feed/              The core feed module
      components/      Feed-specific React components (ComposePanel, MediaCard, CommentsSheet)
      data/            Mock/API-shaped feed data initialization
      schemas/         Zod schemas for runtime validation
      store/           Zustand stores for feed state management
      types/           Feed domain TypeScript types
  lib/                 App-wide utilities
```

## 💻 Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run the Development Server:**
   ```bash
   npm run dev
   ```

3. **Open the App:**
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

4. **Testing PWA:**
   To test the PWA features, open the application in a supported mobile browser or Chrome DevTools, and click "Install App" or "Add to Home Screen".

## 📝 License

This project is open-source and available under the MIT License.