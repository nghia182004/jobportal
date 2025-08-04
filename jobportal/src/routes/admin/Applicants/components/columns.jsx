import React, { use } from "react";
import PropTypes from "prop-types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui-reusable/dropdown-menu";
import { Button } from "@/components/ui-reusable/button";
import { ArrowUpDown, Eye, File, MoreHorizontal, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import CellAction from "./cell-action";

export const columns = [
  {
    accessorKey: "username",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          User name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "gmail",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },

  {
    accessorKey: "contact",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Contact
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "resume",
    header: "Resume",
    cell: ({ row }) => {
      const { resume, resumeName } = row.original;
      return (
        <Link
          to={resume}
          target="_blank"
          className="flex items-center text-purple-500"
        >
          <File className="w-4 h-4 mr-2"></File>
          <p className="w-44 truncate">{resumeName}</p>
        </Link>
      );
    },
  },

  {
    accessorKey: "appliedAt",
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
      const { id, username, gmail } = row.original;
      return (
        <CellAction id={id} username={username} gmail={gmail}></CellAction>
      );
    },
  },
];
