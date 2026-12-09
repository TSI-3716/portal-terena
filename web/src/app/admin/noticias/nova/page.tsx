import type { Metadata } from "next";
import { NoticiaForm } from "@/app/admin/noticias/form";
import { PageHeading } from "@/components/site-layout";
import { listAldeiasAdmin } from "@/lib/admin/aldeias";

export const metadata: Metadata = { title: "Nova notícia" };

export default async function NovaNoticiaPage() {
  const aldeias = await listAldeiasAdmin();

  return (
    <>
      <PageHeading title="Nova notícia" />
      <NoticiaForm aldeias={aldeias} />
    </>
  );
}
