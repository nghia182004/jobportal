import React from "react";
import PropTypes from "prop-types";
import { cva } from "class-variance-authority";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const bannerVariants = cva(
  "border text-center p-4 text-sm flex items-center w-full rounded-md shadow-md",
  {
    variants: {
      variant: {
        warning: "bg-yellow-200/80 border-yellow-300 text-primary",
        success: "bg-emerald-700/80 border-emerald-300 text-secondary",
      },
    },
    defaultVariants: {
      variant: "warning",
    },
  }
);

const iconMap = {
  warning: AlertTriangle,
  success: CheckCircle,
};

function Banner(props) {
  const { variant = "warning", label } = props;
  const Icon = iconMap[variant] || iconMap.warning;

  return (
    <div className={cn(bannerVariants({ variant }))}>
      <Icon className="h-4 w-4 mr-2" />
      {label}
    </div>
  );
}

Banner.propTypes = {
  variant: PropTypes.oneOf(["warning", "success"]),
  label: PropTypes.string.isRequired,
};

Banner.defaultProps = {
  variant: "warning",
};

export default Banner;
