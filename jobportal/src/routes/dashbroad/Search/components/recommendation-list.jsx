import React from "react";
import PropTypes from "prop-types";
import RecommendationItem from "./Recommendation-item";

RecommendationCategoryList.propTypes = {
  recommendation: PropTypes.arrayOf(
    PropTypes.shape({
      category_name: PropTypes.string,
      category_id: PropTypes.string,
    })
  ),
};

function RecommendationCategoryList(props) {
  const { recommendation } = props;

  return (
    <div className="items-center gap-x-2 overflow-x-auto pb-2 pt-2">
      <p>Recommendation for you</p>
      <div className="flex items-center gap-x-2 overflow-x-auto pb-2 pt-2">
        {recommendation.map((recommendation) => (
          <RecommendationItem
            key={recommendation.category_id}
            label={recommendation.category_name}
            value={recommendation.category_id}
          />
        ))}
      </div>
    </div>
  );
}

export default RecommendationCategoryList;
