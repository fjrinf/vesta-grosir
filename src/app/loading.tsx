"use client";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-vesta-emerald text-white font-bold text-2xl animate-pulse shadow-lg shadow-vesta-emerald/25">
          V
        </div>
        <p className="text-sm text-muted-foreground font-medium animate-pulse">
          Memuat...
        </p>
      </div>
    </div>
  );
}