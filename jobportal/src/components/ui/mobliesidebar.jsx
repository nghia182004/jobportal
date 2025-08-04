import React from "react";
import PropTypes from "prop-types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui-reusable/sheet";
import { Menu } from "lucide-react";
import Sidebar from "./sidebar";

MoblieSideBar.propTypes = {};

function MoblieSideBar(props) {
  return (
    <Sheet>
      <SheetTrigger className="md:hidden pr-4 hover:opacity-75 transition">
        <Menu />
      </SheetTrigger>
      <SheetContent className="bg-white p-0" side="left">
        <Sidebar />
      </SheetContent>
    </Sheet>
  );
}

export default MoblieSideBar;
