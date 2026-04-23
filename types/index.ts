/**
 * 共享 TypeScript 类型（PRD 2.2 — types/）
 * 与 Prisma 模型互补的领域类型可在此定义。
 */

export type SavedProductStatus =
  | "watching"
  | "selected"
  | "listed"
  | "archived";

export type SubscriptionPlan = "free" | "basic" | "pro" | "enterprise";
