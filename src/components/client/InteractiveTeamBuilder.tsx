"use client";

import { createTeam } from "@/actions/team/create";
import { Student } from "@/generated/prisma";
import { recommendStudents, RecommendStudentSettings } from "@/lib/teamAlgorithm";
import { EllipsisVertical, Plus, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DragEvent, useActionState, useEffect, useState } from "react";
import { Heading } from "../typography";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { FormField } from "./FormField";

interface InteractiveTeamBuilderProps {
  courseId: string;
  students: Student[];
}

const showSign = Intl.NumberFormat("en-US", {
  signDisplay: "always",
});

export function InteractiveTeamBuilder({ courseId, students }: InteractiveTeamBuilderProps) {
  const [teamMembers, setTeamMembers] = useState<Student[]>([]);
  const [settings, setSettings] = useState<RecommendStudentSettings>({
    WORK_WITH_WEIGHT: 7,
    EXPERIENCE_WEIGHT: 5,
    MAJOR_WEIGHT: 2,
  });
  const [dragAction, setDragAction] = useState<"add" | "remove">();
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [formState, formAction, isFormPending] = useActionState(createTeam, null);
  const router = useRouter();

  useEffect(() => {
    setSettings({
      WORK_WITH_WEIGHT: Number(localStorage.getItem("WORK_WITH_WEIGHT")) || 7,
      EXPERIENCE_WEIGHT: Number(localStorage.getItem("EXPERIENCE_WEIGHT")) || 5,
      MAJOR_WEIGHT: Number(localStorage.getItem("MAJOR_WEIGHT")) || 2,
    });
  }, []);

  useEffect(() => {
    if (formState?.success) {
      setIsDialogOpen(false);
      setTeamMembers([]);
      router.refresh();
    }
  }, [formState]);

  const recommendedStudents = recommendStudents(students, teamMembers, settings);

  function addToTeam(student: Student) {
    setTeamMembers((p) => p.concat(student));
  }

  function removeFromTeam(student: Student) {
    setTeamMembers((p) => p.filter((s) => s.id !== student.id));
  }

  function onDragEnd() {
    setDragAction(undefined);
  }

  function onDropInTable(event: DragEvent<HTMLDivElement>) {
    const dragDataString = event.dataTransfer.getData("application/json");
    if (!dragDataString) return;
    const dragData = JSON.parse(dragDataString);
    if (dragData.action !== "add") return;
    const student = students.find((stu) => stu.id === dragData.studentId);
    if (student) addToTeam(student);
    setDragAction(undefined);
    document.removeEventListener("dragend", onDragEnd);
  }

  function onDropInList(event: DragEvent<HTMLDivElement>) {
    const dragDataString = event.dataTransfer.getData("application/json");
    if (!dragDataString) return;
    const dragData = JSON.parse(dragDataString);
    if (dragData.action !== "remove") return;
    const student = students.find((stu) => stu.id === dragData.studentId);
    if (student) removeFromTeam(student);
    setDragAction(undefined);
    document.removeEventListener("dragend", onDragEnd);
  }

  function onDragStart(student: Student, addOrRemove: "add" | "remove") {
    function dragStart(event: DragEvent<HTMLDivElement>) {
      setDragAction(addOrRemove);
      document.addEventListener("dragend", onDragEnd);
      event.dataTransfer.setData(
        "application/json",
        JSON.stringify({
          action: addOrRemove,
          studentId: student.id,
        })
      );
      event.dataTransfer.effectAllowed = "move";
    }
    return dragStart;
  }

  return (
    <section className="grid md:grid-cols-[1fr_350px] grid-rows-[max-content_1fr_max-content] gap-y-3 gap-x-4 max-md:gap-y-6 h-full overflow-hidden">
      <div className="md:row-span-2 grid grid-rows-[max-content_max-content] md:grid-rows-subgrid h-full overflow-auto relative">
        {dragAction === "add" && (
          <div
            className="absolute inset-0 z-10 row-start-2 p-4 rounded-md bg-accent/50 grid place-items-center border backdrop-blur-sm starting:opacity-0 transition-opacity"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDropInTable}>
            <p className="text-foreground">Drag here to add student to team</p>
          </div>
        )}
        <Heading as="h2" className="self-end max-md:mb-3">
          Team Members
        </Heading>
        {teamMembers.length > 0 && (
          <div className="overflow-auto border rounded-lg max-h-full">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/35 hover:bg-primary-text/10">
                  <TableHead>Name</TableHead>
                  <TableHead className="w-[1px] whitespace-nowrap"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="[&>:nth-child(even)]:not-hover:bg-muted/15">
                {teamMembers.map((member) => {
                  return (
                    <TableRow key={member.id} className="hover:bg-primary-text/10" draggable onDragStart={onDragStart(member, "remove")}>
                      <TableCell>{member.name}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <EllipsisVertical />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem variant="destructive" onClick={() => removeFromTeam(member)}>
                              <Trash /> Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        {teamMembers.length === 0 && (
          <div className="overflow-auto border rounded-lg max-h-full p-4 grid place-items-center">
            <p className="text-muted-foreground text-center">No members in team</p>
          </div>
        )}
      </div>
      <div className="md:row-span-2 md:grid md:grid-rows-subgrid h-full">
        <Heading as="h3" className="self-end max-md:mb-3 px-1 max-md:px-0">
          Suggested students
        </Heading>
        <div className="h-full overflow-auto relative px-1 max-md:px-0">
          {dragAction === "remove" && (
            <div
              className="absolute inset-0 z-10 row-start-2 p-4 rounded-md bg-accent/50 grid place-items-center border backdrop-blur-sm starting:opacity-0 transition-opacity"
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDropInList}>
              <p className="text-sm text-muted-foreground">Drag here to remove from team</p>
            </div>
          )}
          {recommendedStudents.map((student) => {
            return (
              <div
                className="bg-muted/25 border border-muted/65 hover:border-muted hover:bg-muted/35 mb-2 rounded-md p-4"
                key={student.id}
                draggable
                onDragStart={onDragStart(student, "add")}>
                <header className="grid grid-cols-[1fr_max-content] grid-rows-[max-content_max-content]">
                  <p className="font-semibold">{student.name}</p>
                  <p className="text-sm text-muted-foreground">{student.major}</p>
                  <Button size="sm" variant="ghost.primary" className="row-span-full col-start-2" onClick={() => addToTeam(student)}>
                    <Plus />
                    Add
                  </Button>
                </header>
                {student.why.length > 0 && (
                  <>
                    <p className="text-sm font-semibold mt-2 text-foreground/85">Criteria</p>
                    <ul>
                      {student.why.map((reason, idx) => {
                        return (
                          <p key={idx} className="text-sm text-muted-foreground">
                            {reason.reason} ({showSign.format(reason.weight)})
                          </p>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <footer className="flex col-span-full gap-3">
        <Dialog open={isDialogOpen} onOpenChange={(open) => setIsDialogOpen(open)}>
          <DialogTrigger asChild>
            <Button size="lg">Save team</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save team</DialogTitle>
              <DialogDescription>Give this team a name before saving</DialogDescription>
            </DialogHeader>
            <form action={formAction}>
              <FormField name="name" errors={formState?.error?.name}>
                <FormField.Label>Team name</FormField.Label>
                <FormField.Input type="text" defaultValue={formState?.fields?.name} />
              </FormField>
              <input type="hidden" name="students" value={teamMembers.map((m) => m.id).join(",")} />
              <input type="hidden" name="courseId" value={courseId} />
              {formState?.error?.students && <p className="text-destructive text-sm mt-4">{formState.error.students}</p>}
              <DialogFooter className="mt-4">
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isFormPending}>
                  Save team
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <Button size="lg" variant="ghost.primary" onClick={() => setTeamMembers([])}>
          Clear team
        </Button>
        <Button size="lg" variant="ghost" asChild>
          <Link href={`/${courseId}`}>Cancel</Link>
        </Button>
      </footer>
    </section>
  );
}
