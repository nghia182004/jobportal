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
    accessorKey: "logo",
    header: "Logo",
    cell: ({ row }) => {
      const { logo } = row.original;
      return (
        <div className="w-20 h-20 flex items-center justify-center relative rounded-md overflow-hidden">
          <img
            src={logo}
            alt="Logo"
            className="w-full h-full object-contain"
          ></img>
        </div>
      );
    },
  },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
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
            <Link to={`/admin/companies/${id}`}>
              <DropdownMenuItem className="hover:bg-neutral-200">
                <Pencil className="w-4 h-4 mr-2"></Pencil>
                Edit
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
