import { getSection, GetSectionReturn } from "@/actions/section/get";
import { AddStudentsDialog } from "@/components/client/AddStudentsDialog";
import { Breadcrumbs, Crumb } from "@/components/server/Breadcrumbs";
import { ColumnDef, DataTable } from "@/components/server/DataTable";
import { Main } from "@/components/server/Main";
import { Heading } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

interface SectionPageProps {
  params: Promise<{
    courseId: string;
    sectionId: string;
  }>;
}

const getSectionCached = cache(getSection);

export async function generateMetadata({ params }: SectionPageProps) {
  const { courseId, sectionId } = await params;
  const section = await getSectionCached(courseId, sectionId);

  if (!section) {
    notFound();
  }

  const displayName = section.name ? `${section.name} (${section.crn})` : section.crn;

  return {
    title: `${displayName} in ${section.course.name}`,
  };
}

const studentTableColumns: ColumnDef<NonNullable<GetSectionReturn>["students"][number]>[] = [
  {
    header: "Student name",
    accessKey: "name",
  },
  {
    header: "Email",
    getData({ row }) {
      return (
        <Link href={`mailto:${row.email}`} className="text-primary-text underline underline-offset-2">
          {row.email}
        </Link>
      );
    },
  },
  {
    header: "Major",
    accessKey: "major",
  },
  {
    header: "Languages",
    getData({ row }) {
      if (row.languages.length === 0) {
        return <p className="text-muted-foreground">None</p>;
      }

      return row.languages.join(", ");
    },
  },
];

export default async function SectionPage({ params }: SectionPageProps) {
  const { courseId, sectionId } = await params;
  const section = await getSectionCached(courseId, sectionId);

  if (!section) {
    notFound();
  }

  const displayName = section.name ? `${section.name} (${section.crn})` : section.crn;

  return (
    <Main>
      <Breadcrumbs>
        <Crumb href="/">Home</Crumb>
        <Crumb href={`/${courseId}`}>{section.course.name}</Crumb>
        <Crumb href="#">{displayName}</Crumb>
      </Breadcrumbs>
      <Heading as="h1">{displayName}</Heading>
      <section className="mt-6">
        <header className="grid grid-cols-[1fr_max-content] items-center mb-3">
          <Heading as="h2">Section Students</Heading>
          <AddStudentsDialog sectionId={section.id}>
            <Button>
              <Plus />
              Add students
            </Button>
          </AddStudentsDialog>
        </header>
        <DataTable data={section.students} columns={studentTableColumns} />
      </section>
    </Main>
  );
}
