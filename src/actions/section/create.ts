"use server";

import { PrismaClientKnownRequestError } from "@/generated/prisma/runtime/library";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import z from "zod";

const createSectionSchema = z.object({
  crn: z.string().regex(/[0-9]{5,}/, "CRN should be a string of 5 numbers"),
  name: z.string().optional(),
  courseId: z.nanoid({
    pattern: /[A-Za-z0-9_-]{10,}/,
  }),
});

export async function createSection(_: unknown, formData: FormData) {
  const fields = Object.fromEntries(formData.entries());
  const { data, error } = createSectionSchema.safeParse(fields);
  if (error) return { error: z.flattenError(error).fieldErrors, fields };

  try {
    const newSection = await prisma.section.create({
      data: {
        ...data,
        courseId: data.courseId,
      },
    });

    redirect(`${data.courseId}/${newSection.id}`);
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      return {
        error: {
          crn: ["This CRN already exists"],
        },
        fields,
      };
    }
  }
}
