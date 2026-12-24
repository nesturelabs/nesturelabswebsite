"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { siteContentSchema } from "@nesturelabs/content";
import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { checkNewPassword } from "@/lib/password";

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
    await db.updateProject(id, data);
  } else {
    await db.createProject(data);
  }
  revalidatePath("/projects");
  redirect("/projects");
}

export async function deleteProject(id: string) {
  await requireAuth();
  await db.deleteProject(id);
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
    await db.updateTestimonial(id, data);
  } else {
    await db.createTestimonial(data);
  }
  revalidatePath("/testimonials");
  redirect("/testimonials");
}

export async function deleteTestimonial(id: string) {
  await requireAuth();
  await db.deleteTestimonial(id);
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
    await db.updateFaq(id, data);
  } else {
    await db.createFaq(data);
  }
  revalidatePath("/faq");
  redirect("/faq");
}

export async function deleteFaq(id: string) {
  await requireAuth();
  await db.deleteFaq(id);
  revalidatePath("/faq");
}

export async function deleteMessage(id: string) {
  await requireAuth();
  await db.deleteContactSubmission(id);
  revalidatePath("/messages");
}

export async function updateSiteSettings(formData: FormData) {
  await requireAuth();
  const raw = formData.get("content");
  if (typeof raw !== "string") throw new Error("Missing content payload");

  // Reject content the public site can't render: it would otherwise silently
  // fall back to the defaults the moment this save went live.
  const parsed = siteContentSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Site content is invalid at "${issue.path.join(".")}": ${issue.message}`);
  }
  await db.saveSiteSettings(parsed.data);
  revalidatePath("/settings");
}

export type PasswordState = { ok?: true; error?: string } | undefined;

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return { error: "Your session has expired. Sign in again." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const problem = checkNewPassword(current, next, String(formData.get("confirm") ?? ""));
  if (problem) return { error: problem };

  try {
    const user = await db.getAdminUserByEmail(email);
    if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
      return { error: "Your current password is incorrect." };
    }
    await db.upsertAdminUser({ email: user.email, name: user.name, passwordHash: await bcrypt.hash(next, 12) });
  } catch {
    return { error: "Couldn't update your password right now. Try again in a moment." };
  }
  return { ok: true };
}
