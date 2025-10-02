"use client";

import { getCSVHeaders as _getCSVHeaders } from "@/actions/csv";
import { createStudents } from "@/actions/student/create";
import { useRouter } from "next/navigation";
import React, { ChangeEvent, useActionState, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { FormField } from "./FormField";

enum AddStudentsPage {
  UPLOAD_CSV,
  PROCESSING_CSV,
  MAP_COLUMNS,
}

const createStudentKeys = [
  { name: "name", display: "Name" },
  { name: "email", display: "Email" },
  { name: "major", display: "Major (optional)" },
] as const;
const MIN_COLS_COUNT = createStudentKeys.length - 1;

interface AddStudentsDialogProps extends React.PropsWithChildren {
  sectionId: string;
}

export function AddStudentsDialog({ sectionId, children }: AddStudentsDialogProps) {
  const [formState, formAction, isFormPending] = useActionState(createStudents, null);
  const [step, setStep] = useState<AddStudentsPage>(AddStudentsPage.UPLOAD_CSV);
  const [csvHeaders, setCSVHeaders] = useState<string[]>([]);
  const [csvReadError, setCSVReadError] = useState<string>();
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    if (formState?.success) {
      setIsDialogOpen(false);
      router.refresh();
    }
  }, [formState, router]);

  async function getCSVHeaders(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      setStep(AddStudentsPage.UPLOAD_CSV);
      return;
    }

    setStep(AddStudentsPage.PROCESSING_CSV);

    try {
      setCSVReadError(undefined);
      const headers = await _getCSVHeaders(file);
      if (headers.length < MIN_COLS_COUNT) {
        setStep(AddStudentsPage.UPLOAD_CSV);
        setCSVReadError(`Insufficient number of columns in CSV. Minimum ${MIN_COLS_COUNT}.`);
        return;
      }

      setCSVHeaders(headers);
      setStep(AddStudentsPage.MAP_COLUMNS);
    } catch (e) {
      setCSVReadError("An error occurred reading your CSV file");
      console.error(e);
    }
  }

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        setIsDialogOpen(open);

        if (!open) {
          setCSVHeaders([]);
          setCSVReadError(undefined);
          setStep(AddStudentsPage.UPLOAD_CSV);
        }
      }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-auto">
        {step === AddStudentsPage.UPLOAD_CSV ? (
          <DialogHeader>
            <DialogTitle>Add students</DialogTitle>
            <DialogDescription>Upload a CSV of student data to get started</DialogDescription>
          </DialogHeader>
        ) : (
          <DialogHeader>
            <DialogTitle>Map columns</DialogTitle>
            <DialogDescription>Map your columns to the data we need and we&apos;ll be set!</DialogDescription>
          </DialogHeader>
        )}
        <form action={formAction}>
          <div className="grid gap-4">
            <FormField name="file" errors={formState?.error?.file}>
              <FormField.Label className="text-muted-foreground">Upload CSV</FormField.Label>
              <FormField.Input type="file" accept=".csv" name="file" id="file" onChange={getCSVHeaders} />
            </FormField>
            <input type="hidden" name="sectionId" value={sectionId} />
            {csvReadError && <p className="text-sm text-destructive">{csvReadError}</p>}
          </div>
          {step === AddStudentsPage.PROCESSING_CSV && <p className="mt-6 text-center text-sm text-muted-foreground">Processing the CSV...</p>}
          {step === AddStudentsPage.MAP_COLUMNS && (
            <div className="grid grid-cols-[max-content_1fr] max-sm:grid-cols-1 gap-y-2 gap-x-4 mt-6">
              {createStudentKeys.map((field, idx) => {
                return (
                  <div key={idx} className="grid grid-cols-subgrid gap-y-2 items-center col-span-full">
                    <label htmlFor={field.name}>{field.display}</label>
                    <Select name={field.name}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose field..." />
                      </SelectTrigger>
                      <SelectContent>
                        {csvHeaders.map((header) => {
                          return (
                            <SelectItem key={header} value={header}>
                              {header}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                      {formState?.error?.[field.name] && <p className="col-start-2 text-sm text-destructive">{formState?.error?.[field.name]}</p>}
                    </Select>
                  </div>
                );
              })}
            </div>
          )}
          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isFormPending || step === AddStudentsPage.UPLOAD_CSV}>
              Add students
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
