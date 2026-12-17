import { notFound } from "next/navigation";
import { HelpArticleView } from "@/components/help-center/help-article-view";
import { getHelpArticle } from "@/lib/data/help-articles";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS } from "@/lib/routes";
import { objectIdSchema } from "@/lib/validations";

export default async function HelpArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [article, account] = await Promise.all([getHelpArticle(id), getPublicAccount()]);
  if (!article) notFound();

  return <HelpArticleView article={article} links={PUBLIC_LINKS} account={account} />;
}
