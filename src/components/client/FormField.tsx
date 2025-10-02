"use client";

import React, { createContext, useContext } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

const FormFieldContext = createContext<FormFieldProps | null>(null);

interface FormFieldProps extends React.PropsWithChildren {
  errors?: string[];
  name: string;
}

export function FormField(props: FormFieldProps) {
  return (
    <FormFieldContext.Provider value={props}>
      <div className="grid gap-2">
        {props.children}
        {props.errors?.map((error, idx) => {
          return (
            <p key={idx} className="text-sm text-destructive">
              {error}
            </p>
          );
        })}
      </div>
    </FormFieldContext.Provider>
  );
}

FormField.Label = function FormFieldLabel(props: React.ComponentProps<"label">) {
  const ctx = useContext(FormFieldContext);
  if (!ctx) throw new Error("FormField.Label must be used within a FormField component");

  return (
    <Label htmlFor={ctx.name} {...props}>
      {props.children}
    </Label>
  );
};

FormField.Input = function FormFieldInput(props: React.ComponentProps<"input">) {
  const ctx = useContext(FormFieldContext);
  if (!ctx) throw new Error("FormField.Input must be used within a FormField component");
  const inputProps = { name: ctx.name, id: ctx.name, ...props };

  return <Input {...inputProps} />;
};
