"use client";
import { ErrorCard } from "@/components/ui";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return <ErrorCard detail={error.message} retry={reset} />;
}
