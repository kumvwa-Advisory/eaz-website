import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { RegisterFlow } from "@/components/site/register-flow";

export const metadata: Metadata = {
  title: "Apply for membership",
  description:
    "Choose a class of membership of the Economics Association of Zambia and apply online. Sign-in is handled in the member portal.",
};

export default function MemberRegisterPage() {
  return (
    <>
      <PageHeader
        title="Apply for membership"
        parents={[{ label: "Membership", href: "/membership" }]}
        lead="Pick the class that matches your practice, then complete the application. The Secretariat reviews every application before any payment is due."
      />

      <section className="container-page py-10">
        <RegisterFlow />
      </section>
    </>
  );
}
