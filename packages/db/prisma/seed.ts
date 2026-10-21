import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { defaultSiteContent } from "../../content/src/default-content";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nesturelabs.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Nesture Labs Admin",
      passwordHash,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: { id: "main", content: defaultSiteContent },
  });

  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: "Orbit Logistics Platform",
          sector: "Logistics",
          category: "web",
          summary: "Replaced spreadsheet dispatch with a real-time fleet dashboard.",
          stack: ["Next.js", "PostgreSQL", "AWS"],
          result: "42% faster dispatch",
          order: 0,
        },
        {
          title: "Finch Banking App",
          sector: "Fintech",
          category: "mobile",
          summary: "Cross-platform mobile banking app with biometric auth.",
          stack: ["Flutter", "Node.js"],
          result: "4.8★ store rating",
          order: 1,
        },
        {
          title: "Clarity Support Agent",
          sector: "SaaS",
          category: "ai",
          summary: "LLM agent that resolves 60% of tier-1 support tickets.",
          stack: ["Python", "LangChain", "RAG"],
          result: "60% ticket deflection",
          order: 2,
        },
      ],
    });
  }

  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          quote:
            "Nesture Labs rebuilt our platform in two months and it has not gone down once since launch.",
          clientName: "Dinithi Perera",
          role: "COO",
          company: "Orbit Logistics",
          rating: 5,
          order: 0,
        },
        {
          quote: "The team shipped weekly and never missed a commitment. Rare for an agency.",
          clientName: "Marcus Lee",
          role: "Founder",
          company: "Finch",
          rating: 5,
          order: 1,
        },
        {
          quote: "Handover was clean. We own every account and every line of code.",
          clientName: "Sanjay Fernando",
          role: "CTO",
          company: "Clarity",
          rating: 5,
          order: 2,
        },
      ],
    });
  }

  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    await prisma.faqItem.createMany({
      data: defaultSiteContent.faq.map((f, i: number) => ({
        question: f.question,
        answer: f.answer,
        order: i,
      })),
    });
  }

  console.log("Seed complete. Admin login:", adminEmail, "/", adminPassword);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
