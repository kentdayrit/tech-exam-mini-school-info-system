"use client";

import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type ColumnDef,
  type RowSelectionState,
} from "@tanstack/react-table";
import { useState, useMemo } from "react";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor: keyof T | ((row: T) => unknown);
  editable?: boolean;
  filterable?: boolean;
}

export interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: DataTableColumn<T>[];
  searchPlaceholder?: string;
  filterOptions?: { id: string; label: string; options: { value: string; label: string }[] };
  filterValue?: string;
  onSearch?: (value: string) => void;
  onFilter?: (columnId: string, value: string) => void;
  onInlineEdit?: (id: string, field: string, value: unknown) => Promise<void>;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void | Promise<void>;
  onBulkDelete?: (ids: string[]) => void | Promise<void>;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = "Search...",
  filterOptions,
  filterValue = "",
  onSearch,
  onFilter,
  onInlineEdit,
  onView,
  onEdit,
  onDelete,
  onBulkDelete,
}: DataTableProps<T>) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [editingCell, setEditingCell] = useState<{ id: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState("");

  const columnHelper = createColumnHelper<T>();
  const tableColumns: ColumnDef<T, unknown>[] = useMemo(() => {
    const cols: ColumnDef<T, unknown>[] = onBulkDelete
      ? [
          columnHelper.display({
            id: "select",
            header: ({ table }) => (
              <input
                type="checkbox"
                checked={table.getIsAllRowsSelected()}
                onChange={table.getToggleAllRowsSelectedHandler()}
                className="rounded border-slate-300"
              />
            ),
            cell: ({ row }) => (
              <input
                type="checkbox"
                checked={row.getIsSelected()}
                onChange={row.getToggleSelectedHandler()}
                className="rounded border-slate-300"
              />
            ),
          }),
        ]
      : [];

    columns.forEach((col) => {
      const accessorFn =
        typeof col.accessor === "function"
          ? col.accessor
          : (row: T) => row[col.accessor as keyof T];
      cols.push(
        columnHelper.accessor(accessorFn as (row: T) => unknown, {
          id: col.id,
          header: col.header,
          cell: (info) => {
            const row = info.row.original;
            const value = info.getValue();
            const strValue = value != null ? String(value) : "";
            const isEditing =
              editingCell?.id === row.id && editingCell?.field === col.id;

            if (col.editable && onInlineEdit && isEditing) {
              return (
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={async () => {
                    if (editValue !== strValue) {
                      await onInlineEdit(row.id, col.id, editValue);
                    }
                    setEditingCell(null);
                  }}
                  onKeyDown={async (e) => {
                    if (e.key === "Enter") {
                      if (editValue !== strValue) {
                        await onInlineEdit(row.id, col.id, editValue);
                      }
                      setEditingCell(null);
                    }
                    if (e.key === "Escape") setEditingCell(null);
                  }}
                  autoFocus
                  className="w-full rounded border border-indigo-300 px-2 py-1 text-sm"
                />
              );
            }

            if (col.editable && onInlineEdit) {
              return (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCell({ id: row.id, field: col.id });
                    setEditValue(strValue);
                  }}
                  className="w-full text-left hover:bg-slate-100 rounded px-2 py-1 -mx-2 -my-1"
                >
                  {strValue || "—"}
                </button>
              );
            }

            return <span>{strValue || "—"}</span>;
          },
        })
      );
    });

    if (onView || onEdit || onDelete) {
      cols.push(
        columnHelper.display({
          id: "actions",
          header: "Actions",
          cell: ({ row }) => (
            <div className="flex gap-2">
              {onView && (
                <button
                  type="button"
                  onClick={() => onView(row.original)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  View
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(row.original)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(row.original)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
          ),
        })
      );
    }

    return cols;
  }, [
    columns,
    editingCell,
    editValue,
    onInlineEdit,
    onView,
    onEdit,
    onDelete,
    onBulkDelete,
    columnHelper,
  ]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      globalFilter,
      rowSelection,
    },
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const selectedIds = table.getFilteredSelectedRowModel().rows.map((r) => r.original.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={globalFilter}
          onChange={(e) => {
            setGlobalFilter(e.target.value);
            onSearch?.(e.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        {filterOptions && onFilter && (
          <select
            value={filterValue}
            onChange={(e) => onFilter(filterOptions.id, e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All {filterOptions.label}</option>
            {filterOptions.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
        {onBulkDelete && selectedIds.length > 0 && (
          <button
            type="button"
            onClick={async () => {
              await onBulkDelete(selectedIds);
              setRowSelection({});
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete {selectedIds.length} selected
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700"
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 text-sm text-slate-800">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.getPageCount() > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded border border-slate-300 px-3 py-1 text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
