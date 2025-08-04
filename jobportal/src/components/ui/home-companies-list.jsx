import React from "react";
import PropTypes from "prop-types";
import Box from "../ui-reusable/box";
import { useNavigate } from "react-router-dom";
import qs from "query-string";
import { Card } from "../ui-reusable/card";
HomeCompaniesList.propTypes = {
  companies: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      id: PropTypes.string,
    })
  ),
};
export const CompaniesListItemCard = ({ company }) => {
  const navigate = useNavigate();

  return (
    <Card
      className="flex items-center gap-2 p-4 text-muted-foreground hover:text-purple-500 hover:border-purple-500 hover:shadow-md cursor-pointer"
      onClick={() => navigate(`/company/${company.id}`)}
    >
      <h2 className="font-serif font-semibold tracking-wide whitespace-nowrap">
        {company.name}
      </h2>
    </Card>
  );
};
function HomeCompaniesList(props) {
  const { companies } = props;
  return (
    <Box className="flex-col my-12">
      <h2 className="text-2xl tracking-wider font-bold font-sans">
        Feature companies actively hiring
      </h2>
      <div className="mt-12 w-full flex items-center justify-center flex-wrap gap-4">
        {companies.map((item) => (
          <CompaniesListItemCard key={item.id} company={item} />
        ))}
      </div>
    </Box>
  );
}

export default HomeCompaniesList;
