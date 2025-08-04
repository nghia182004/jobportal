import React from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui-reusable/dropdown-menu";
import { Button } from "@/components/ui-reusable/button";
import { ArrowUpDown, Eye, MoreHorizontal, Pencil } from "lucide-react";
import { Link } from "react-router-dom";

export const columns = [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "isPublished",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Published
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const { isPublished } = row.original;
      return (
        <div
          className={cn(
            "border pax-2 py-1 text-xs rounded-md w-24 text-center",
            isPublished
              ? "border-emerald-500 bg-emerald-100/80"
              : "border-red-500 bg-red-100/80"
          )}
        >
          {isPublished ? "Published" : "Unpublished"}
        </div>
      );
    },
  },
  {
    accessorKey: "category",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "company",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Company
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "createAt",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    id: "action",
    cell: ({ row }) => {
      const { id } = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="bg-black text-white"
              variant={"ghost"}
              size={"icon"}
            >
              <MoreHorizontal className="h-4 w-4 "></MoreHorizontal>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-white">
            <Link to={`/admin/jobs/${id}`}>
              <DropdownMenuItem className="hover:bg-neutral-200">
                <Pencil className="w-4 h-4 mr-2"></Pencil>
                Edit
              </DropdownMenuItem>
            </Link>
            <Link to={`/admin/jobs/${id}/applicants`}>
              <DropdownMenuItem className="hover:bg-neutral-200">
                <Eye className="w-4 h-4 mr-2"></Eye>
                Applicants
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
