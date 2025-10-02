import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

export type ColumnDef<T extends object> =
  | keyof T
  | ({
      header: string;
    } & (
      | {
          getData: ({ row }: { row: T }) => React.ReactNode;
          accessKey?: never;
        }
      | {
          accessKey: keyof T;
          getData?: never;
        }
    ));

interface DataTableProps<T extends object> {
  data: T[];
  columns: ColumnDef<T>[];
  emptyMessage?: string;
}

function isValidReactNode(item: unknown): item is React.ReactNode {
  return (
    ["string", "number", "bigint", "boolean"].includes(typeof item) ||
    item === undefined ||
    item === null ||
    React.isValidElement(item) ||
    (Array.isArray(item) && (item.length === 0 || isValidReactNode(item[0])))
  );
}

export function DataTable<T extends object>(props: DataTableProps<T>) {
  if (props.data.length === 0) {
    return (
      <div className="overflow-auto border rounded-lg max-h-full p-4 grid place-items-center">
        <p className="text-muted-foreground text-center">{props.emptyMessage ?? "No data to display"}</p>
      </div>
    );
  }

  return (
    <div className="overflow-auto border rounded-lg max-h-full">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/35 hover:bg-primary-text/10">
            {props.columns.map((col) => {
              if (typeof col === "symbol") return;
              if (typeof col === "object") {
                return <TableHead key={col.header}>{col.header}</TableHead>;
              }
              return <TableHead key={col}>{col}</TableHead>;
            })}
          </TableRow>
        </TableHeader>
        <TableBody className="[&>:nth-child(even)]:not-hover:bg-muted/15">
          {props.data.map((row, idx) => {
            return (
              <TableRow key={idx} className="hover:bg-primary-text/10">
                {props.columns.map((column, colIdx) => {
                  if (typeof column === "object") {
                    if (column.getData !== undefined) {
                      return <TableCell key={colIdx}>{column.getData({ row })}</TableCell>;
                    } else if (
                      column.accessKey !== undefined &&
                      typeof column.accessKey === "string" &&
                      Object.keys(row).includes(column.accessKey)
                    ) {
                      const cellValue = row[column.accessKey];

                      if (isValidReactNode(cellValue)) {
                        return <TableCell key={colIdx}>{cellValue}</TableCell>;
                      }
                    } else {
                      throw new Error(`Invalid column definition for column ${column.header}`);
                    }
                  }

                  if (typeof column === "string" && row[column] && isValidReactNode(row[column])) {
                    return <TableCell key={colIdx}>{row[column]}</TableCell>;
                  }

                  throw new Error(`Invalid column definition: ${String(typeof column === "object" ? column.header : column)}`);
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
