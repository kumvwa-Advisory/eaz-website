import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { getPublishedPage } from "@/lib/eaz-api";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { page } = await getPublishedPage(slug);
  if (!page) return { title: "Page not found" };
  return { title: page.title, description: page.summary || undefined };
}

export default async function StandingPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { page } = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <>
      <PageHeader title={page.title} lead={page.summary || undefined} />

      <article className="container-page py-14 lg:py-18">
        <div className="mx-auto max-w-3xl">
          {page.image ? (
            <div className="relative mb-9 aspect-[3/2] w-full overflow-hidden bg-paper">
              <Image
                src={page.image}
                alt={page.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-cover"
              />
            </div>
          ) : null}

          {page.bodyHtml ? (
            <div
              className="prose-column max-w-none text-[17px] leading-[1.8] text-[#4b4f58]"
              dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
            />
          ) : null}
        </div>
      </article>
    </>
  );
}
