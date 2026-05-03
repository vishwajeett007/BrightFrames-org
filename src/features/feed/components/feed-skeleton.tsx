import { GalleryVerticalEnd } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

export function FeedSkeleton() {
  return (
    <div className="h-svh overflow-hidden bg-background text-foreground">
      <div className="mx-auto grid h-full max-w-7xl lg:grid-cols-[228px_minmax(0,1fr)] xl:grid-cols-[228px_minmax(0,1fr)_320px]">
        <aside className="hidden border-r bg-card/80 px-4 py-5 lg:block">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GalleryVerticalEnd className="size-5" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>

          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </div>

          <div className="mt-8 space-y-5">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </aside>

        <main className="relative h-full min-w-0 overflow-hidden border-x bg-card">
          <div className="absolute inset-x-0 top-0 z-20 border-b bg-card/90 px-3 py-3 backdrop-blur">
            <div className="mx-auto flex max-w-3xl items-center gap-3">
              <Skeleton className="h-9 flex-1" />
              <Skeleton className="size-9 rounded-lg" />
              <Skeleton className="size-9 rounded-lg" />
            </div>
          </div>

          <div className="flex h-full snap-y snap-mandatory overflow-hidden pt-10">
            <div className="flex min-h-[100svh] w-full snap-start items-center justify-center px-3 py-16 sm:px-6">
              <article className="grid w-full max-w-5xl items-center gap-3 md:grid-cols-[minmax(0,440px)_84px]">
                <div className="relative mx-auto aspect-[9/16] h-[calc(100svh-8rem)] max-h-[780px] min-h-[520px] w-full max-w-[438px] overflow-hidden rounded-lg border bg-muted">
                  <Skeleton className="absolute inset-0 rounded-lg" />
                  <div className="absolute inset-x-0 top-0 p-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-44" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 space-y-3 p-4">
                    <div className="flex gap-2">
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                </div>

                <div className="mx-auto flex w-full max-w-[438px] items-center justify-between rounded-lg border bg-card/90 p-2 md:h-[calc(100svh-8rem)] md:max-h-[780px] md:min-h-[520px] md:w-auto md:flex-col">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex min-w-16 items-center gap-2 md:min-w-0 md:flex-col"
                    >
                      <Skeleton className="size-9 rounded-lg" />
                      <Skeleton className="h-3 w-9" />
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </main>

        <aside className="hidden overflow-y-auto bg-background px-4 py-5 xl:block">
          <div className="rounded-lg border bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-14" />
              </div>
              <Skeleton className="size-7 rounded-lg" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
