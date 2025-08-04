import React, { useRef } from "react";
import PropTypes from "prop-types";
import CategoriesItem from "./categories-item";

CategoriesList.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.string,
    })
  ),
};

function CategoriesList(props) {
  const { categories } = props;

  return (
    <div className="flex items-center gap-x-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-neutral-500 scrollbar-track-gray-100">
      {categories.map((category) => (
        <CategoriesItem
          key={category.id}
          label={category.name}
          value={category.id}
        />
      ))}
    </div>
  );
}

export default CategoriesList;
