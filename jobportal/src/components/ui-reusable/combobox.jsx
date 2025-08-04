import * as React from "react";
import PropTypes from "prop-types";
import { Check, ChevronsUpDown, Search } from "lucide-react";

import { cn } from "@/lib/utils";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { ListItem } from "./list-item";

export const Combobox = (props) => {
  const { options, value, onChange, heading } = props;
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filtered, setFiltered] = React.useState([]);

  const handleSearchTerm = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    setFiltered(
      options.filter((item) =>
        item.label.toLowerCase().includes(term.toLowerCase())
      )
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value
            ? options.find((option) => option.value === value)?.label
            : "Select option..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 " />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 md:min-w-96">
        <Command className="bg-white">
          <div className="w-full px-2 py-1 flex items-center border rounded-md border-gray-300">
            <Search className="mr-2 h-4 w-4 min-w-4 " />
            <input
              className="flex-1 w-full outline-none text-sm py-1 "
              type="text"
              placeholder="Search category"
              onChange={handleSearchTerm}
              value={searchTerm}
            />
          </div>
          <CommandList>
            <CommandGroup heading={heading}>
              {searchTerm === "" ? (
                options.map((option) => (
                  <ListItem
                    key={option.value}
                    category={option}
                    onSelect={() => {
                      onChange(option.value === value ? "" : option.value);
                      setOpen(false);
                    }}
                    isChecked={option?.value === value}
                  />
                ))
              ) : filtered.length > 0 ? (
                filtered.map((option) => (
                  <ListItem
                    key={option.value}
                    category={option}
                    onSelect={() => {
                      onChange(option.value === value ? "" : option.value);
                      setOpen(false);
                    }}
                    isChecked={option?.value === value}
                  />
                ))
              ) : (
                <CommandEmpty>No Category Found</CommandEmpty>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

Combobox.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    })
  ).isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  heading: PropTypes.string.isRequired,
};

Combobox.defaultProps = {
  value: "",
};

export default Combobox;
