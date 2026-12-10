import { Asterisk } from "lucide-react";
import Link from "next/link";

export function UniCoreMark() {
  return (
    <Link href="/" className="uc-mark" aria-label="UniCore home">
      <span><Asterisk size={23} strokeWidth={2.6} /></span>UniCore<span className="uc-period">.</span>
    </Link>
  );
}
