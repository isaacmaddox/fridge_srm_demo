import z from "zod";
import { $ZodFlattenedError } from "zod/v4/core";

export type CreateActionResponse<T extends z.ZodType> = Promise<{
  success?: boolean;
  fields: z.input<T>;
  error?: $ZodFlattenedError<z.infer<T>>["fieldErrors"];
}>;
