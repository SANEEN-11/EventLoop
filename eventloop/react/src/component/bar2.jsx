import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function BarGraphChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/collegeeventcountgraph")
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error("Error fetching bar graph data:", err);
      });
  }, []);

  return (
    <div style={{ width: "100%", height: "400px" }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            type="category"
            label={{
              value: "Colleges",
              position: "insideBottom",
              offset: -15,
            }}
          />
          <YAxis
            type="number"
            label={{
              value: "Number of Events",
              position: "insideLeft",
              angle: -90,
              offset: 10,
              dy: 60,
            }}
          />
          <Tooltip />
          <Bar dataKey="events" fill="#80ACCA" barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
