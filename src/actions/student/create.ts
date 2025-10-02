"use server";

import { Prisma } from "@/generated/prisma";
import prisma from "@/lib/prisma";
import { CreateActionResponse } from "@/lib/types";
import z from "zod";
import { readCSVFile } from "../csv";

const createStudentsSchema = z.object({
  file: z.file().mime("text/csv", "File must be a CSV file"),
  name: z.string("Please select a field").min(1, "Please select a field"),
  email: z.string("Please select a field").min(1, "Please select a field"),
  major: z.string("Please select a field").optional(),
  sectionId: z.nanoid({
    pattern: /[A-Za-z0-9_-]{10,}/,
  }),
});

export async function createStudents(_: unknown, formData: FormData): CreateActionResponse<typeof createStudentsSchema> {
  const fields = Object.fromEntries(formData.entries()) as z.input<typeof createStudentsSchema>;
  const { data, error } = createStudentsSchema.safeParse(fields);
  if (error) {
    console.error(error);
    return { error: z.flattenError(error).fieldErrors, fields };
  }

  const dataSchema = z.object({
    [data.name]: z.string(),
    [data.email]: z.email("Invalid email address"),
    ...(data.major ? { [data.major]: z.string().optional() } : {}),
  });

  const studentData = await readCSVFile(data.file);

  try {
    const studentCreateData: Prisma.StudentCreateManyInput[] = studentData.map((obj) => {
      const { data: objectData, error } = dataSchema.safeParse(obj);
      if (error) {
        console.error(z.flattenError(error).fieldErrors);
        throw new Error("Invalid CSV data");
      }

      return {
        name: objectData[data.name],
        email: objectData[data.email],
        major: data.major ? objectData[data.major] : undefined,
        sectionId: data.sectionId,
      } as Prisma.StudentCreateManyInput;
    });

    await prisma.student.createMany({
      data: studentCreateData,
    });

    return {
      success: true,
      fields,
    };
  } catch {
    return {
      fields,
      error: {
        email: ["Invalid email found in CSV"],
      },
    };
  }
}
