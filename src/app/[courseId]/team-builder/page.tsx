import { getCourseWithStudents } from "@/actions/course/get";
import { InteractiveTeamBuilder } from "@/components/client/InteractiveTeamBuilder";
import { Breadcrumbs, Crumb } from "@/components/server/Breadcrumbs";
import { Main } from "@/components/server/Main";
import { Heading } from "@/components/typography";
import { Student } from "@/generated/prisma";
import { notFound } from "next/navigation";
import { cache } from "react";

const getCourseWithStudentsCached = cache(getCourseWithStudents);

interface TeamBuilderPageProps {
  params: Promise<{ courseId: string }>;
}

export async function generateMetadata({ params }: TeamBuilderPageProps) {
  const { courseId } = await params;
  const course = await getCourseWithStudentsCached(courseId);
  if (!course) {
    notFound();
  }

  return {
    title: `Team Builder for ${course.name}`,
  };
}

export default async function TeamBuilderPage({ params }: TeamBuilderPageProps) {
  const { courseId } = await params;
  const course = await getCourseWithStudentsCached(courseId);
  if (!course) {
    notFound();
  }

  const students = course.sections.reduce<Student[]>((acc, section) => acc.concat(section.students), []);

  return (
    <Main className="grid grid-rows-[max-content_1fr] gap-y-6 h-svh">
      <header>
        <Breadcrumbs>
          <Crumb href="/">Home</Crumb>
          <Crumb href={`/${courseId}`}>{course.name}</Crumb>
          <Crumb href="#">Team builder</Crumb>
        </Breadcrumbs>
        <Heading as="h1">Team Builder</Heading>
      </header>
      <InteractiveTeamBuilder courseId={course.id} students={students} />
    </Main>
  );
}
