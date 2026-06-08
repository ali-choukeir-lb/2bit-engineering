import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@twobit.local";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "changeme";
  const name = process.env.SEED_ADMIN_NAME ?? "Site Admin";

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", name, passwordHash, emailVerified: now },
    create: { email, name, role: "ADMIN", passwordHash, emailVerified: now },
  });
  console.log(`Admin ready: ${admin.email}`);

  const backfilled = await prisma.user.updateMany({
    where: { emailVerified: null },
    data: { emailVerified: now },
  });
  if (backfilled.count > 0) {
    console.log(`Backfilled emailVerified on ${backfilled.count} pre-existing user(s).`);
  }

  // Site-wide settings
  const settingDefaults = [
    { id: "contact.email", value: "2BitEngineering@gmail.com" },
    { id: "contact.phone", value: "+961 70 633 184" },
    { id: "contact.location", value: "Beirut, Lebanon" },
    { id: "social.linkedin", value: "" },
    { id: "social.instagram", value: "" },
  ];
  for (const s of settingDefaults) {
    await prisma.siteSetting.upsert({ where: { id: s.id }, update: {}, create: s });
  }
  console.log("Site settings seeded.");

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
      order: 10,
    },
  });

  await prisma.service.upsert({
    where: { slug: "workflow-automation" },
    update: {},
    create: {
      slug: "workflow-automation",
      title: "Automation",
      description:
        "Custom scripts, scheduled jobs, and workflow automations that eliminate repetitive work.",
      features: [
        "Zapier / n8n / custom scripts",
        "Scheduled jobs & cron",
        "API integrations",
        "Email & notification flows",
      ],
      order: 25,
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
      order: 30,
    },
  });

  await prisma.tier.upsert({
    where: { slug: "starter" },
    update: {},
    create: {
      slug: "starter",
      name: "Starter",
      price: "$1.2k",
      cadence: "one-off",
      blurb: "Single landing or marketing page on our stack. Ideal for validating a concept fast.",
      features: [
        "1 page, mobile-first",
        "Contact form → your inbox",
        "Deploy to your VPS or ours",
        "Source code handed over",
      ],
      featured: false,
      order: 10,
    },
  });

  await prisma.tier.upsert({
    where: { slug: "growth" },
    update: {},
    create: {
      slug: "growth",
      name: "Growth",
      price: "$3.5k",
      cadence: "from",
      blurb: "Full marketing site with services, portfolio, lead capture, and an admin to update content yourself.",
      features: [
        "Up to 6 sections + case studies",
        "Auth + admin dashboard",
        "Lead pipeline (NEW / READ / ARCHIVED)",
        "Postgres + Prisma + migrations",
        "PM2 + Nginx + Let's Encrypt setup",
      ],
      featured: true,
      order: 20,
    },
  });

  await prisma.tier.upsert({
    where: { slug: "custom" },
    update: {},
    create: {
      slug: "custom",
      name: "Custom",
      price: "Talk",
      cadence: "to us",
      blurb: "Apps with custom flows, integrations, billing, dashboards, or anything you can't buy off-the-shelf.",
      features: [
        "Discovery + scoping call",
        "Design system + component library",
        "Third-party integrations",
        "Ongoing support agreement",
      ],
      featured: false,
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
