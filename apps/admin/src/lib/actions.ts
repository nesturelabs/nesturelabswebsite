"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@nesturelabs/db";

async function requireAuth() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
}

const projectSchema = z.object({
  title: z.string().min(1),
  sector: z.string().min(1),
  category: z.enum(["web", "mobile", "ai", "cloud"]),
  summary: z.string().min(1),
  stack: z.string().transform((s) => s.split(",").map((v) => v.trim()).filter(Boolean)),
  result: z.string().optional(),
  imageUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

export async function saveProject(id: string | null, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = projectSchema.parse({ ...raw, published: formData.get("published") === "on" });

  if (id) {
    await prisma.project.update({ where: { id }, data });
  } else {
    await prisma.project.create({ data });
  }
  revalidatePath("/projects");
  redirect("/projects");
}

export async function deleteProject(id: string) {
  await requireAuth();
  await prisma.project.delete({ where: { id } });
  revalidatePath("/projects");
}

const testimonialSchema = z.object({
  quote: z.string().min(1),
  clientName: z.string().min(1),
  role: z.string().min(1),
  company: z.string().min(1),
  rating: z.coerce.number().min(1).max(5).default(5),
  avatarUrl: z.string().optional(),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

export async function saveTestimonial(id: string | null, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = testimonialSchema.parse({ ...raw, published: formData.get("published") === "on" });

  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }
  revalidatePath("/testimonials");
  redirect("/testimonials");
}

export async function deleteTestimonial(id: string) {
  await requireAuth();
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/testimonials");
}

const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

export async function saveFaq(id: string | null, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = faqSchema.parse({ ...raw, published: formData.get("published") === "on" });

  if (id) {
    await prisma.faqItem.update({ where: { id }, data });
  } else {
    await prisma.faqItem.create({ data });
  }
  revalidatePath("/faq");
  redirect("/faq");
}

export async function deleteFaq(id: string) {
  await requireAuth();
  await prisma.faqItem.delete({ where: { id } });
  revalidatePath("/faq");
}

export async function deleteMessage(id: string) {
  await requireAuth();
  await prisma.contactSubmission.delete({ where: { id } });
  revalidatePath("/messages");
}

export async function updateSiteSettings(formData: FormData) {
  await requireAuth();
  const raw = formData.get("content");
  if (typeof raw !== "string") throw new Error("Missing content payload");

  const parsed = JSON.parse(raw);
  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: { content: parsed },
    create: { id: "main", content: parsed },
  });
  revalidatePath("/settings");
}
