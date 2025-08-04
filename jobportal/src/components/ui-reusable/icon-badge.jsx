import React from "react";
import PropTypes from "prop-types";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const backgroundVariants = cva(
  "rounded-full flex items-center justify-center",
  {
    variants: {
      variant: {
        default: "bg-purple-100",
        success: "bg-emerald-100",
      },
      size: {
        default: "p-2",
        sm: "p-1",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const iconVariants = cva("", {
  variants: {
    variant: {
      default: "text-purple-700",
      success: "text-emerald-700",
    },
    size: {
      default: "h-8 w-8",
      sm: "h-4 w-4",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

function IconBadge(props) {
  const { icon: Icon, variant, size } = props;

  return (
    <div className={cn(backgroundVariants({ variant, size }))}>
      <Icon className={cn(iconVariants({ variant, size }))} />
    </div>
  );
}

IconBadge.propTypes = {
  icon: PropTypes.elementType.isRequired,
  variant: PropTypes.oneOf(["default", "success"]),
  size: PropTypes.oneOf(["default", "sm"]),
};

IconBadge.defaultProps = {
  variant: "warning",
  size: "default",
};

export default IconBadge;
