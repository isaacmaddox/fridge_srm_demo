"use client";

import { createSection } from "@/actions/section/create";
import { useActionState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { FormField } from "./FormField";

interface AddSectionDialogProps {
  courseId: string;
}

export function AddSectionDialog({ courseId, children }: React.PropsWithChildren<AddSectionDialogProps>) {
  const [formState, formAction, isFormPending] = useActionState(createSection, null);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add new section</DialogTitle>
          <DialogDescription>Creating a section will allow you to add students</DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <div className="grid gap-4">
            <FormField name="crn" errors={formState?.error.crn}>
              <FormField.Label>Course reference number (CRN)</FormField.Label>
              <FormField.Input type="text" />
            </FormField>
            <FormField name="name" errors={formState?.error.name}>
              <FormField.Label>
                Section name <span className="text-muted-foreground">(optional)</span>
              </FormField.Label>
              <FormField.Input type="text" />
            </FormField>
            <input type="hidden" name="courseId" value={courseId} />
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
