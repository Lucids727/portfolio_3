import type { Metadata } from "next";
import { GuestbookAdminClient } from "@/components/GuestbookAdminClient";

export const metadata: Metadata = {
  title: "guestbook admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GuestbookAdminPage() {
  return <GuestbookAdminClient />;
}
