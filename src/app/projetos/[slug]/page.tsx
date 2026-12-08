import type { Metadata } from "next";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { CasePage } from "@/components/pages/CasePage";
import { CASE_SLUGS, caseMetadata } from "@/components/pages/caseMetadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return caseMetadata((await params).slug, "pt");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <LocaleProvider locale="pt">
      <CasePage slug={slug} />
    </LocaleProvider>
  );
}
