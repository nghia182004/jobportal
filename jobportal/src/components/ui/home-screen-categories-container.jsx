import React from "react";
import PropTypes from "prop-types";
import Box from "../ui-reusable/box";
import { Card } from "../ui-reusable/card";
import { iconMapping, IconNames } from "@/lib/utils";

import qs from "query-string";
import { useNavigate } from "react-router-dom";
HomeSreenCategoriesContainer.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.string,
    })
  ),
};

export const Icon = ({ name = IconNames }) => {
  const IconComponent = iconMapping[name];

  return IconComponent ? (
    <IconComponent className="w-5 h-5"></IconComponent>
  ) : null;
};

export const CategoryListItemCard = ({ data }) => {
  const navigate = useNavigate();

  const handleClick = (categoryId) => {
    const href = qs.stringifyUrl({
      url: "/search",
      query: {
        categoryId: categoryId || undefined,
      },
    });
    navigate(href);
  };
  return (
    <Card
      className="flex items-center gap-2 p-2 text-muted-foreground hover:text-purple-500 hover:border-purple-500 hover:shadow-md cursor-pointer"
      onClick={() => handleClick(data.id)}
    >
      <Icon name={data.name} className="flex-shrink-0" />
      <span className="flex-1 truncate whitespace-nowrap">{data.name}</span>
    </Card>
  );
};
function HomeSreenCategoriesContainer(props) {
  const { categories } = props;
  return (
    <Box className="mt-12">
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.map((item) => (
          <CategoryListItemCard key={item.id} data={item} />
        ))}
      </div>
    </Box>
  );
}

export default HomeSreenCategoriesContainer;
