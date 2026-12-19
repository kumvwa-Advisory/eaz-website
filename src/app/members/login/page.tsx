import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PORTAL_LOGIN_URL } from "@/lib/portal";

export const metadata: Metadata = {
  title: "Member login",
  description: "Sign in to the Economics Association of Zambia member portal.",
};

/**
 * Accounts live in the member portal, so this page is only a doorway: anyone who
 * still has the old website link lands on the portal's own sign-in screen.
 */
export default function MemberLoginPage() {
  redirect(PORTAL_LOGIN_URL);
}
