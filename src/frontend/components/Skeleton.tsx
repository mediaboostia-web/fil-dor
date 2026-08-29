import React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[#ece4cf]/60 rounded-xl ${className}`}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white p-5 rounded-2xl border border-[#ece4cf] shadow-sm space-y-3">
      <div className="flex justify-between items-center">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr className="border-b border-[#ece4cf]/60">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-3.5 px-2">
          <Skeleton className="h-4 w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}

export function KanbanColumnSkeleton() {
  return (
    <div className="bg-[#f9f7f1] rounded-2xl p-3.5 border border-[#ece4cf] space-y-3 min-h-[450px]">
      <div className="flex justify-between items-center mb-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
      <div className="space-y-3">
        <div className="bg-white p-4 rounded-xl border border-[#ece4cf] space-y-2.5">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#ece4cf] space-y-2.5">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-2 w-full" />
        </div>
      </div>
    </div>
  );
}
