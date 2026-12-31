import Link from "next/link";
import { PlainShell } from "@/components/plain/PlainShell";

export default function NotFound() {
  return (
    <PlainShell>
      <h1>Not here.</h1>
      <p className="plain-lead">
        That URL isn’t on this site. <Link href="/">Go to the home page.</Link>
      </p>
    </PlainShell>
  );
}
