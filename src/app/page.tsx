import type { Metadata } from "next";
import { CampusLanding } from "@/features/unicore/campus-landing";

export const metadata: Metadata = {
  title: "UniCore | Campus operations",
  description: "Follow a teaching handoff from faculty leave to the student timetable.",
};

export default function Page() {
  return <CampusLanding />;
}
