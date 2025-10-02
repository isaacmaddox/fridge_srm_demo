import { getCourse, GetCourseReturn } from "@/actions/course/get";
import { AddSectionDialog } from "@/components/client/AddSectionDialog";
import { DateDisplay } from "@/components/client/DateDisplay";
import { Breadcrumbs, Crumb } from "@/components/server/Breadcrumbs";
import { ColumnDef, DataTable } from "@/components/server/DataTable";
import { Main } from "@/components/server/Main";
import { Heading } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ExternalLink, Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

interface CoursePageProps {
  params: Promise<{ courseId: string }>;
}

const getCourseCached = cache(getCourse);

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { courseId } = await params;
  const course = await getCourseCached(courseId);

  if (!course) {
    notFound();
  }

  return {
    title: course.name,
  };
}

const sectionTableColumns: ColumnDef<NonNullable<GetCourseReturn>["sections"][number]>[] = [
  {
    header: "CRN",
    getData({ row }) {
      return (
        <Link href={`/${row.courseId}/${row.id}`} className="text-primary-text underline underline-offset-2">
          {row.crn}
        </Link>
      );
    },
  },
  {
    header: "Section name",
    accessKey: "name",
  },
  {
    header: "Student count",
    getData({ row }) {
      return row._count.students;
    },
  },
];

const teamTableColumns: ColumnDef<NonNullable<GetCourseReturn>["teams"][number]>[] = [
  {
    header: "Team name",
    accessKey: "name",
  },
];

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseId } = await params;
  const course = await getCourseCached(courseId);

  if (!course) {
    notFound();
  }

  const studentCount = course.sections.reduce((acc, section) => acc + section._count.students, 0);

  return (
    <Main>
      <Breadcrumbs>
        <Crumb href="/">Home</Crumb>
        <Crumb href={`/${course.id}`}>{course.name}</Crumb>
      </Breadcrumbs>
      <Heading as="h1">{course.name}</Heading>
      <p className="mt-2 text-muted-foreground">
        {course.code} &bull; Created <DateDisplay date={course.createdAt} /> &bull; Updated <DateDisplay date={course.updatedAt} />
      </p>
      <section className="mt-6">
        <header className="grid grid-cols-[1fr_max-content] items-center mb-3">
          <Heading as="h2">Course Sections</Heading>
          <AddSectionDialog courseId={course.id}>
            <Button>
              <Plus />
              Add section
            </Button>
          </AddSectionDialog>
        </header>
        <DataTable data={course.sections} columns={sectionTableColumns} emptyMessage="No sections to display" />
      </section>
      <section className="mt-6">
        <header className="grid grid-cols-[1fr_max-content] items-center mb-3">
          <Heading as="h2">Course Teams</Heading>
          {studentCount > 0 && (
            <Button variant="ghost.primary" asChild>
              <Link href={`/${course.id}/team-builder`}>
                <ExternalLink />
                Create team
              </Link>
            </Button>
          )}
          {studentCount === 0 && <p className="text-sm text-muted-foreground">Add students to build teams</p>}
        </header>
        <DataTable data={course.teams} columns={teamTableColumns} emptyMessage="No teams to display" />
      </section>
    </Main>
  );
}
