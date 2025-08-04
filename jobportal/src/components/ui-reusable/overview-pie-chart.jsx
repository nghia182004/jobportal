import React from "react";
import PropTypes from "prop-types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const PURPLE_COLORS = [
  "#8a2be2",
  "#9932cc",
  "#a020f0",
  "#9370db",
  "#ba55d3",
  "#8b008b",
  "#800080",
  "#9400d3",
  "#9932cc",
  "#800080",
];

export const OverviewPieChart = (props) => {
  const filterData = props.data?.filter((item) => item.value !== 0) || [];
  return (
    <ResponsiveContainer width="100%" height={350}>
      <PieChart>
        <Pie
          data={filterData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          label={({ name, value }) => `${name}: ${value}`}
        >
          {filterData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={PURPLE_COLORS[index % PURPLE_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

// Add propTypes after component declaration
OverviewPieChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      value: PropTypes.number,
    })
  ),
};
