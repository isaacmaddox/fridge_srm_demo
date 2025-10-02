"use client";

import { createCourse } from "@/actions/course/create";
import { useActionState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { FormField } from "./FormField";

export function AddCourseDialog({ children }: React.PropsWithChildren) {
  const [formState, formAction, isFormPending] = useActionState(createCourse, null);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add new course</DialogTitle>
          <DialogDescription>Creating a course will allow you to track students</DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <div className="grid gap-4">
            <FormField name="code" errors={formState?.error?.code}>
              <FormField.Label>Course code</FormField.Label>
              <FormField.Input type="text" placeholder="CEN3031" />
            </FormField>
            <FormField name="name" errors={formState?.error?.name}>
              <FormField.Label>Course name</FormField.Label>
              <FormField.Input type="text" placeholder="Software Engineering 1" />
            </FormField>
          </div>
          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isFormPending}>
              {!isFormPending ? "Create" : "Creating..."}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
