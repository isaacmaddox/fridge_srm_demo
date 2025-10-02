"use server";

import prisma from "@/lib/prisma";

export type GetAllCoursesReturn = Awaited<ReturnType<typeof getAllCourses>>;

export async function getAllCourses() {
  return prisma.course.findMany({
    include: {
      sections: {
        select: {
          id: true,
          crn: true,
          name: true,
          _count: {
            select: {
              students: true,
            },
          },
        },
      },
    },
  });
}

export type GetCourseReturn = Awaited<ReturnType<typeof getCourse>>;

export async function getCourse(courseId: string) {
  return prisma.course.findUnique({
    where: {
      id: courseId,
    },
    include: {
      sections: {
        include: {
          _count: { select: { students: true } },
        },
      },
      teams: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export async function getCourseWithStudents(courseId: string) {
  return prisma.course.findUnique({
    where: {
      id: courseId,
    },
    include: {
      sections: {
        include: {
          students: true,
        },
      },
    },
  });
}
