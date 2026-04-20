import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@twobit.local";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "changeme";
  const name = process.env.SEED_ADMIN_NAME ?? "Site Admin";

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", name, passwordHash },
    create: { email, name, role: "ADMIN", passwordHash },
  });
  console.log(`Admin ready: ${admin.email}`);

  await prisma.service.upsert({
    where: { slug: "web-development" },
    update: {},
    create: {
      slug: "web-development",
      title: "Web Development",
      description:
        "Custom, responsive marketing sites and web apps built on modern frameworks.",
      features: [
        "Next.js / React",
        "SEO-friendly & fast",
        "CMS integration",
        "Accessibility-first",
      ],
      priceTier: "From $1,500",
      order: 10,
    },
  });

  await prisma.service.upsert({
    where: { slug: "api-and-backend" },
    update: {},
    create: {
      slug: "api-and-backend",
      title: "API & Backend",
      description:
        "REST / tRPC APIs, authentication, databases, and integrations.",
      features: ["PostgreSQL", "Auth & RBAC", "Third-party integrations", "CI/CD"],
      priceTier: "From $2,000",
      order: 20,
    },
  });

  await prisma.service.upsert({
    where: { slug: "design-and-ui" },
    update: {},
    create: {
      slug: "design-and-ui",
      title: "Design & UI",
      description:
        "Design systems, component libraries, and UX-focused interfaces.",
      features: ["Design tokens", "Figma handoff", "Tailwind CSS", "Prototyping"],
      priceTier: "From $900",
      order: 30,
    },
  });

  await prisma.portfolio.upsert({
    where: { slug: "sample-case-study" },
    update: {},
    create: {
      slug: "sample-case-study",
      title: "Sample Case Study",
      summary:
        "Placeholder portfolio entry — replace with a real project from the admin dashboard.",
      description:
        "Describe the client, the problem, what you built, the stack, and the outcome. Add an image URL for a thumbnail.",
      tech: ["Next.js", "TypeScript", "Tailwind", "PostgreSQL"],
      order: 10,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
