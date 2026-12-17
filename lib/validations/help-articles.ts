import { z as zod } from "zod";
import { requiredTextSchema } from "./fields";

export const ARTICLE_CONTENT_MAX_LENGTH = 5000;

export const helpArticleSchema = zod.object({
  title: requiredTextSchema("El título"),
  content: requiredTextSchema("El contenido", ARTICLE_CONTENT_MAX_LENGTH),
});
