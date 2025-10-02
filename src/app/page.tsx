import { getAllCourses, GetAllCoursesReturn } from "@/actions/course/get";
import { AddCourseDialog } from "@/components/client/AddCourseDialog";
import { DateDisplay } from "@/components/client/DateDisplay";
import { Breadcrumbs, Crumb } from "@/components/server/Breadcrumbs";
import { ColumnDef, DataTable } from "@/components/server/DataTable";
import { Main } from "@/components/server/Main";
import { Heading } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Student Relationship Manager",
};

export const dynamic = "force-dynamic";

const courseTableColumns: ColumnDef<GetAllCoursesReturn[number]>[] = [
  {
    header: "Course name",
    getData({ row }) {
      return (
        <Link href={`/${row.id}`} className="text-primary-text underline underline-2">
          {row.name}
        </Link>
      );
    },
  },
  {
    header: "Course code",
    accessKey: "code",
  },
  {
    header: "Sections",
    getData({ row }) {
      if (row.sections.length === 0) {
        return <p className="text-muted-foreground">No sections</p>;
      }

      return row.sections.map((section) => {
        return (
          <p key={section.id}>
            <Link href={`/${row.id}/${section.id}`} className="text-primary-text underline underline-offset-2">
              {section.name ? `${section.name} (${section.crn})` : section.crn}
            </Link>
          </p>
        );
      });
    },
  },
  {
    header: "Student count",
    getData({ row }) {
      return row.sections.reduce((acc, c) => acc + c._count.students, 0);
    },
  },
  {
    header: "Last updated",
    getData({ row }) {
      return <DateDisplay date={row.updatedAt} showTime />;
    },
  },
];

export default async function Home() {
  const courses = await getAllCourses();

  return (
    <Main>
      <Breadcrumbs>
        <Crumb href="/">Home</Crumb>
      </Breadcrumbs>
      <Heading as="h1">Welcome Back</Heading>
      <section className="mt-6">
        <header className="grid grid-cols-[1fr_max-content] items-center mb-3">
          <Heading as="h2">Your Courses</Heading>
          <AddCourseDialog>
            <Button>
              <Plus />
              Add course
            </Button>
          </AddCourseDialog>
        </header>
        <DataTable data={courses} columns={courseTableColumns} />
      </section>
    </Main>
  );
}
