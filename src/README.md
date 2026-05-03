# Source Structure

This project uses a feature-first layout so new product areas can scale without mixing unrelated code.

```txt
src/
  app/                 Next.js routes, layouts, metadata, and global CSS
  components/ui/       Shared shadcn UI primitives used across features
  components/theme/    App-wide theme controls
  features/
    feed/
      components/      Feed-only React components and screens
      data/            Mock/API-shaped feed data
      schemas/         Zod schemas for runtime validation
      store/           Zustand stores for feed state
      types/           Feed domain TypeScript types
      index.ts         Public exports for the feed feature
  lib/                 App-wide utilities
```

When adding a new domain, create a sibling under `features/` and expose only the components or helpers the rest of the app should import through that feature's `index.ts`.
