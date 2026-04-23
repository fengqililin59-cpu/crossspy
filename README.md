# CrossSpy

面向跨境电商卖家的 **Next.js 14（App Router）** 应用：智能选品、AI Listing、竞品监控与利润计算。认证使用 [Clerk](https://clerk.com)，数据层使用 [Prisma](https://www.prisma.io) + PostgreSQL，部分能力使用 [Anthropic Claude](https://www.anthropic.com) 与 [Stripe](https://stripe.com) 结账。

## 功能列表

- **落地页**：产品介绍、登录/注册入口（Clerk）。
- **控制台概览**：欢迎语、关键指标卡片、核心模块快捷入口、最新爆品预览（Mock 数据滚动）。
- **爆品雷达**：多平台热销榜单、筛选与排序（Mock API）。
- **竞品分析**：链接分析、差评关键词与监控占位流程。
- **AI Listing**：按套餐配额调用 Claude 生成标题/五点/描述/关键词，并写入数据库。
- **利润计算器**：费用与 ROI 可视化（客户端计算）。
- **我的选品库 / 设置**：占位页，便于后续扩展。
- **订阅与账单**：套餐展示、Stripe Checkout、Webhook 同步套餐到数据库与 Clerk `publicMetadata`。

## 本地运行

**环境要求**：Node.js 20+、npm、PostgreSQL（或使用托管数据库 URL）。

```bash
cd crossspy
cp .env.local.example .env.local
# 编辑 .env.local，至少填写 Clerk、DATABASE_URL（若需 AI/支付再填其余项）

npm install
npx prisma generate
npx prisma db push   # 或 prisma migrate dev，视你的迁移策略而定

npm run dev
```

浏览器访问 `http://localhost:3000`。登录后进入 `/dashboard`。

## 环境变量说明

复制 `.env.local.example` 为 `.env.local`。以下为 **与本仓库代码直接相关** 的变量（示例文件中另有 PRD 预留项，可按需启用）。

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | PostgreSQL 连接串；未配置时部分功能（配额、Webhook 写库）会降级或不可用。 |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk 前端公钥。 |
| `CLERK_SECRET_KEY` | Clerk 服务端密钥。 |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | 登录页路径，默认与项目一致为 `/login`。 |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | 注册页路径，默认 `/register`。 |
| `ANTHROPIC_API_KEY` | Claude API；未配置时 AI Listing 接口返回 503。 |
| `STRIPE_SECRET_KEY` | Stripe 服务端密钥；结账创建依赖。 |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook 签名密钥。 |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe.js 可发布密钥（前端结账跳转可不强制，视实现而定）。 |
| `NEXT_PUBLIC_APP_URL` | 站点公网根 URL（元数据 `metadataBase`、Checkout 回调等）；本地可填 `http://localhost:3000`。 |
| `VERCEL_URL` | 部署在 Vercel 时由平台注入，用于在未设置 `NEXT_PUBLIC_APP_URL` 时拼接 HTTPS 根地址（见 `create-checkout`）。 |

更多占位与扩展变量见 `.env.local.example` 内注释。

## 部署到 Vercel

1. 将仓库推送到 GitHub / GitLab / Bitbucket。
2. 在 [Vercel](https://vercel.com) 新建项目，导入该仓库，**Root Directory** 选 `crossspy`（若仓库根目录只有此子项目则不必改）。
3. **Build Command**：`npm run build`（默认即可，脚本内含 `prisma generate`）。
4. **Install Command**：`npm install`。
5. 在 Vercel **Environment Variables** 中填写上表所列密钥；生产环境务必设置 `NEXT_PUBLIC_APP_URL` 为你的生产域名（如 `https://your-domain.com`）。
6. 在 Stripe Dashboard 配置 Webhook 端点：`https://你的域名/api/billing/webhook`，事件至少包含 `checkout.session.completed`，并填入 `STRIPE_WEBHOOK_SECRET`。
7. 数据库使用 Vercel Postgres、Supabase、Neon 等均可，将 `DATABASE_URL` 指向同一套 Prisma schema，首次部署后执行迁移或 `db push`（建议在 CI 或本地对生产库执行迁移，而非在 Serverless 冷启动内自动迁移）。

部署完成后执行一次生产环境 smoke 测试：注册登录、打开控制台、触发一次 AI Listing（若已配密钥）、走一遍测试模式的 Stripe 结账。

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 本地开发。 |
| `npm run build` | `prisma generate` + `next build`。 |
| `npm run start` | 生产模式启动（需先 build）。 |
| `npm run lint` | ESLint。 |
| `npm run db:push` / `db:migrate` / `db:studio` | Prisma 常用命令封装。 |

## 技术栈摘要

Next.js 14、React 18、TypeScript、Tailwind CSS、Prisma 5、Clerk、Stripe、Anthropic SDK、Recharts。
