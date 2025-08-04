import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import {
  Code,
  Monitor,
  Smartphone,
  BarChart,
  Cpu,
  Brain,
  Palette,
  Box,
  Clipboard,
  Shield,
  Terminal,
  Lock,
  Cloud,
  Database,
  Globe,
  FileText,
  DollarSign,
  CreditCard,
  Headphones,
  Users,
  Currency,
  Scale,

} from "lucide-react";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formattedString = (input) => {
  const parts = input.split("_")
  const capitalized = parts.map((part) => {
    return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
  })
  return capitalized.join(" ")
}
const IconNames = [
  "Software Development",
  "Web Development",
  "Mobile App Development",
  "Data Science",
  "Machine Learning",
  "Artificial Intelligence",
  "UI/UX Design",
  "Product Management",
  "Project Management",
  "Quality Assurance",
  "DevOps",
  "Cybersecurity",
  "Cloud Computing",
  "Database Administration",
  "Network Engineering",
  "Business Analysis",
  "Sales",
  "Marketing",
  "Customer Support",
  "Human Resources",
  "Finance",
  "Accounting",
  "Legal"
];

const iconMapping = {
  "Software Development": Code,
  "Web Development": Monitor,
  "Mobile App Development": Smartphone,
  "Data Science": BarChart,
  "Machine Learning": Cpu,
  "Artificial Intelligence": Brain,
  "UI/UX Design": Palette,
  "Product Managemennt": Box,
  "Project Managemennt": Clipboard,
  "Quality Assurance": Shield,
  "DevOps": Terminal,
  "Cybersecurity": Lock,
  "Cloud Computing": Cloud,
  "Database Administration": Database,
  "Network Engineering": Globe,
  "Business Analysis": FileText,
  "Sales": DollarSign,
  "Marketing": CreditCard,
  "Customer Support": Headphones,
  "Human Resources": Users,
  "Finance": Currency,
  "Accounting": CreditCard,
  "Legal": Scale
};

export { IconNames, iconMapping };
