"use server";

import prisma from "@/lib/prisma";
import { CreateActionResponse } from "@/lib/types";
import z from "zod";

const createTeamSchema = z.object({
  name: z.string().min(1, "Please specify a team name"),
  // A comma-separated list of nanoids
  students: z.string().regex(/[A-Za-z0-9_-]{10}(,[A-Za-z0-9_-]{10})*/, "Please add students to the team"),
  courseId: z.string(),
});

export async function createTeam(_: unknown, formData: FormData): CreateActionResponse<typeof createTeamSchema> {
  const fields = Object.fromEntries(formData.entries()) as z.input<typeof createTeamSchema>;
  const { data, error } = createTeamSchema.safeParse(fields);
  if (error) return { error: z.flattenError(error).fieldErrors, fields };

  const { name, courseId } = data;
  const studentsConnectData = data.students.split(",").map((id) => ({ id }));

  await prisma.team.create({
    data: {
      name,
      courseId,
      students: {
        connect: studentsConnectData,
      },
    },
  });

  return {
    success: true,
    fields,
  };
}
