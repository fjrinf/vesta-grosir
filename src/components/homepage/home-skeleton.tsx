import { Skeleton } from "@/components/ui/skeleton";

export function HeroSkeleton() {
  return (
    <section className="relative overflow-hidden">
      {/* Background gradient skeleton */}
      <div className="absolute inset-0 bg-gradient-to-br from-vesta-emerald-dark via-vesta-emerald to-emerald-500" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32 xl:py-36 pb-24 sm:pb-32">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge skeleton */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <Skeleton className="h-8 w-64 rounded-full bg-white/15" />
          </div>

          {/* Heading skeleton */}
          <div className="flex flex-col items-center gap-3 mb-5 sm:mb-6">
            <Skeleton className="h-10 sm:h-14 w-[80%] rounded-lg bg-white/15" />
            <Skeleton className="h-10 sm:h-14 w-[60%] rounded-lg bg-white/15" />
          </div>

          {/* Subheading skeleton */}
          <Skeleton className="h-5 sm:h-6 w-[70%] mx-auto mb-8 sm:mb-10 rounded-lg bg-white/15" />

          {/* Search bar skeleton */}
          <div className="max-w-2xl mx-auto">
            <Skeleton className="h-14 sm:h-16 w-full rounded-2xl bg-white/20" />
          </div>

          {/* Trust indicators skeleton */}
          <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 max-w-2xl mx-auto">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 sm:h-20 rounded-xl bg-white/10" />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom wave skeleton */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto block" preserveAspectRatio="none">
          <path d="M0 65C160 80 320 88 480 75C640 62 800 42 960 48C1120 54 1300 72 1380 67L1440 62V100H0V65Z" fill="var(--color-background)" />
        </svg>
      </div>
    </section>
  );
}

export function CategoryGridSkeleton() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header skeleton */}
        <div className="text-center mb-10 sm:mb-12">
          <Skeleton className="h-8 w-48 mx-auto mb-3 rounded-lg" />
          <Skeleton className="h-5 w-72 mx-auto rounded-lg" />
        </div>

        {/* Category Grid skeleton - 12 cards in 3x4 (mobile 2x6, sm 3x4, md 4x3, lg 6x2) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2.5 p-4 sm:p-5 rounded-xl border border-gray-100 bg-white">
              {/* Icon skeleton */}
              <Skeleton className="h-11 w-11 rounded-lg" />
              {/* Text skeleton */}
              <Skeleton className="h-4 w-16 rounded-md" />
              {/* Badge skeleton */}
              <Skeleton className="h-4 w-14 rounded-full mt-1.5" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-100 bg-white overflow-hidden">
          {/* Image skeleton */}
          <Skeleton className="h-48 w-full rounded-none" />
          {/* Content skeleton */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <Skeleton className="h-5 w-3/4 rounded-md" />
            {/* Supplier */}
            <Skeleton className="h-4 w-1/2 rounded-md" />
            {/* Price row */}
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-24 rounded-md" />
              <Skeleton className="h-4 w-16 rounded-md" />
            </div>
            {/* Badges */}
            <div className="flex gap-2">
              <Skeleton className="h-5 w-12 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}