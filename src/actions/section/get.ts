"use server";

import prisma from "@/lib/prisma";

export type GetSectionReturn = Awaited<ReturnType<typeof getSection>>;

export async function getSection(courseId: string, sectionId: string) {
  return prisma.section.findUnique({
    where: {
      id: sectionId,
      courseId,
    },
    include: {
      students: true,
      course: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
