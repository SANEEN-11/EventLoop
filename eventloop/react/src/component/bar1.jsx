import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

export default function BarGraph() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/barchartview")
      .then(response => {
        // Rename "year" to "name" to fit chart
        const formattedData = response.data.map(item => ({
          name: item.year,
          male: item.male,
          female: item.female
        }));
        setData(formattedData);
      })
      .catch(error => {
        console.error("Error fetching bar chart data:", error);
      });
  }, []);

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 20, right: 30, left: 40, bottom: 30 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number"
        tickFormatter={(tick) => Number.isInteger(tick) ? tick : ''} />
        <YAxis dataKey="name" type="category" />
        <Tooltip />
        <Legend verticalAlign="bottom" />
        <Bar dataKey="male" fill="#96DDA5" name="Male" />
        <Bar dataKey="female" fill="#1F78B4" name="Female" />
      </BarChart>
    </ResponsiveContainer>
  );
}
