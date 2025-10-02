"use server";

import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import z from "zod";

const createCourseSchema = z.object({
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
});

export async function createCourse(_: unknown, formData: FormData) {
  const fields = Object.fromEntries(formData.entries());
  const { data, error } = createCourseSchema.safeParse(fields);

  if (error) {
    return {
      error: z.flattenError(error).fieldErrors,
      fields,
    };
  }

  const newCourse = await prisma.course.create({
    data,
  });

  redirect(`/${newCourse.id}`);
}
