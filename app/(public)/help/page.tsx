import { HelpCenterView } from "@/components/help-center/help-center-view";
import { getPublishedArticles } from "@/lib/data/help-articles";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS } from "@/lib/routes";

export default async function HelpCenterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { search } = await searchParams;
  const text = typeof search === "string" ? search.trim().slice(0, 100) : "";
  const [articles, account] = await Promise.all([getPublishedArticles(text), getPublicAccount()]);

  return <HelpCenterView articles={articles} search={text} links={PUBLIC_LINKS} account={account} />;
}
