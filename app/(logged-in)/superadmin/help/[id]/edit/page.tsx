import { notFound } from "next/navigation";
import { HelpArticleForm } from "@/components/help-center/help-article-form";
import { getHelpArticleForm } from "@/lib/data/help-articles";
import { objectIdSchema } from "@/lib/validations";

export default async function EditHelpArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const article = await getHelpArticleForm(id);
  if (!article) notFound();

  return <HelpArticleForm article={article} />;
}
