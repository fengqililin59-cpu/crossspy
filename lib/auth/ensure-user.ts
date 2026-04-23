import { prisma } from "@/lib/db/prisma";

/**
 * 将 Clerk 用户与本地 `users` 行关联（用于 Listing 配额等）。
 */
export async function getOrCreateAppUserForClerk(params: {
  clerkUserId: string;
  email: string;
  name: string | null;
}) {
  const { clerkUserId, email, name } = params;

  return prisma.user.upsert({
    where: { clerkUserId },
    create: {
      clerkUserId,
      email,
      name,
      plan: "free",
    },
    update: {
      email,
      ...(name ? { name } : {}),
    },
  });
}
