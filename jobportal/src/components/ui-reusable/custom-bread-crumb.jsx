import React from "react";
import PropTypes from "prop-types";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";
import { Home } from "lucide-react";
CustomBreadCrumb.propTypes = {
  breadCrumbPage: PropTypes.string,
  breadCrumbItem: PropTypes.arrayOf({
    link: PropTypes.string,
    label: PropTypes.string,
  }),
};

function CustomBreadCrumb(props) {
  const { breadCrumbItem, breadCrumbPage } = props;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink className="flex items-center justify-center" href="/">
            <Home className="w-3 h-3 mr-2"></Home>Home
          </BreadcrumbLink>
        </BreadcrumbItem>

        {breadCrumbItem && (
          <>
            {breadCrumbItem.map((item, i) => (
              <>
                <BreadcrumbSeparator key={i}></BreadcrumbSeparator>
                <BreadcrumbItem key={i}>
                  <BreadcrumbLink href={item.link}>{item.label}</BreadcrumbLink>
                </BreadcrumbItem>
              </>
            ))}
          </>
        )}
        <BreadcrumbSeparator></BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>{breadCrumbPage}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default CustomBreadCrumb;
