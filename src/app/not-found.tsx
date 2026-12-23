import Link from "next/link";
import { Note, Title } from "@/components/ui";

export default function NotFound() {
  return <><Title>Page not found</Title><Note><Link className="text-sky" href="/">Search for a player</Link> instead.</Note></>;
}
