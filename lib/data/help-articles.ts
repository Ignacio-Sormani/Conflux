import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { accentInsensitive } from "@/lib/text-search";
import { HelpArticle } from "@/models";

interface LeanHelpArticle {
  _id: Types.ObjectId;
  title: string;
  content: string;
  isPublished: boolean;
  updatedAt: Date;
  // The text search relevance, only when there is a text to search.
  score?: number;
}

export interface HelpArticleFilters {
  title?: string;
  isPublished?: boolean;
}

export interface HelpArticleListItem {
  id: string;
  title: string;
  isPublished: boolean;
  updatedAt: string;
}

export interface HelpArticles {
  articles: HelpArticleListItem[];
  // Of every article, not of the filtered list.
  counts: { total: number; published: number; drafts: number };
}

export interface HelpArticleFormData {
  id: string;
  title: string;
  content: string;
}

export interface PublishedArticleCard {
  id: string;
  title: string;
  excerpt: string;
}

export interface HelpArticleDetail {
  id: string;
  title: string;
  content: string;
  // A draft the Super Admin opens from the list, before publishing it.
  isPreview: boolean;
}

const EXCERPT_LENGTH = 160;

function excerpt(content: string): string {
  const text = content.replace(/\s+/g, " ").trim();
  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…` : text;
}

export async function getHelpArticles({ title, isPublished }: HelpArticleFilters): Promise<HelpArticles> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return { articles: [], counts: { total: 0, published: 0, drafts: 0 } };

  await connectToDB();
  const [articles, total, published] = await Promise.all([
    HelpArticle.find({
      ...(title && { title: { $regex: accentInsensitive(title), $options: "i" } }),
      ...(isPublished !== undefined && { isPublished }),
    })
      .collation({ locale: "es" })
      .sort({ title: 1 })
      .lean<LeanHelpArticle[]>(),
    HelpArticle.countDocuments(),
    HelpArticle.countDocuments({ isPublished: true }),
  ]);

  return {
    articles: articles.map((article) => ({
      id: article._id.toString(),
      title: article.title,
      isPublished: article.isPublished,
      updatedAt: article.updatedAt.toISOString(),
    })),
    counts: { total, published, drafts: total - published },
  };
}

export async function getHelpArticleForm(articleId: string): Promise<HelpArticleFormData | null> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return null;

  await connectToDB();
  const article = await HelpArticle.findById(articleId).lean<LeanHelpArticle>();
  return article ? { id: article._id.toString(), title: article.title, content: article.content } : null;
}

// The published articles related to a text, by relevance; without a text, all of
// them by title. The help center search and the assistant use the same query.
export async function findPublishedArticles(text?: string): Promise<LeanHelpArticle[]> {
  await connectToDB();
  if (!text?.trim()) {
    return HelpArticle.find({ isPublished: true })
      .collation({ locale: "es" })
      .sort({ title: 1 })
      .lean<LeanHelpArticle[]>();
  }
  return HelpArticle.find({ isPublished: true, $text: { $search: text } }, { score: { $meta: "textScore" } })
    .sort({ score: { $meta: "textScore" } })
    .lean<LeanHelpArticle[]>();
}

export async function getPublishedArticles(search?: string): Promise<PublishedArticleCard[]> {
  const articles = await findPublishedArticles(search);
  return articles.map((article) => ({
    id: article._id.toString(),
    title: article.title,
    excerpt: excerpt(article.content),
  }));
}

export async function getHelpArticle(articleId: string): Promise<HelpArticleDetail | null> {
  await connectToDB();
  const article = await HelpArticle.findById(articleId).lean<LeanHelpArticle>();
  if (!article) return null;

  const isPreview = !article.isPublished;
  if (isPreview && !(await requireRole(UserRole.SUPERADMIN))) return null;

  return { id: article._id.toString(), title: article.title, content: article.content, isPreview };
}
