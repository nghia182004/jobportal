import { cn } from "@/lib/utils";
import PropTypes from "prop-types";

const Box = ({ children, className }) => {
  return (
    <div className={cn("flex items-center justify-between w-full", className)}>
      {children}
    </div>
  );
};

Box.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};

export default Box;
