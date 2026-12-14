import React, { useState, useRef, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import "../styles/scss/components/skillFocusChart.scss";

const SkillFocusChart = ({ functionChartData }) => {
  const PROGRESS_BG = "rgba(214, 219, 237, 0.40)";
  const colorCycle = ["#F5C767", "#4198D7", "#7A61BA", "#39A767"];
  const [tooltipData, setTooltipData] = useState(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [isOverTooltip, setIsOverTooltip] = useState(false);
  const chartRef = useRef(null);
  const tooltipRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target) &&
        chartRef.current &&
        !chartRef.current.contains(event.target)
      ) {
        setTooltipVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!functionChartData || !functionChartData.data) {
    return <div>No data available</div>;
  }

  const { data: chartData } = functionChartData;

  const processedData = chartData.map((item, index) => ({
    name: item.name,
    value: item.value,
    remaining: 100 - item.value,
    color: colorCycle[index % colorCycle.length],
  }));

  const renderCustomLabel = ({ x, y, width, height, value }) => {
    const labelX = x + width + 6;
    const labelY = y + height / 2 + 4;
    const valueText = `${value.toFixed(2)}%`;

    if (value === 100 && labelX > 98) {
      return (
        <text
          x={x + width - 30}
          y={labelY}
          fill="#333"
          fontSize="11"
          fontWeight="400"
          textAnchor="end">
          {valueText}
        </text>
      );
    }

    if (width < 40) {
      return (
        <text
          x={x + width + 4}
          y={labelY}
          fill="#333"
          fontSize="11"
          fontWeight="400"
          textAnchor="start">
          {valueText}
        </text>
      );
    }

    return (
      <text
        x={x + width + 6}
        y={labelY}
        fill="#333"
        fontSize="11"
        fontWeight="400">
        {valueText}
      </text>
    );
  };

  const renderYAxisTick = ({ x, y, payload }) => {
    const text = payload.value;

    return (
      <g>
        <title>{text}</title>
        <text
          x={x}
          y={y}
          fill="#999"
          fontSize={11}
          textAnchor="end"
          dominantBaseline="middle">
          {text.length > 15 ? `${text.substring(0, 12)}...` : text}
        </text>
      </g>
    );
  };

  const handleBarMouseOver = (data, index, event) => {
    if (!chartRef.current) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const container = chartRef.current.getBoundingClientRect();

    const barEndX = rect.right - container.left;
    const barCenterY = rect.top + rect.height / 2 - container.top;

    setTooltipData({
      x: barEndX,
      y: barCenterY - 25,
      ...data,
    });
    setTooltipVisible(true);
    setIsOverTooltip(false);
  };

  const handleBarMouseLeave = () => {
    if (!isOverTooltip) {
      setTooltipVisible(false);
    }
  };

  const handleTooltipMouseEnter = () => {
    setIsOverTooltip(true);
  };

  const handleTooltipMouseLeave = () => {
    setIsOverTooltip(false);
    setTooltipVisible(false);
  };

  const handleChartMouseLeave = (e) => {
    const relatedTarget = e.relatedTarget;
    if (
      relatedTarget &&
      relatedTarget.nodeType &&
      tooltipRef.current &&
      tooltipRef.current.contains(relatedTarget)
    ) {
      return;
    }

    const tooltipElement = tooltipRef.current;
    if (relatedTarget && relatedTarget.nodeType && tooltipElement) {
      let currentElement = relatedTarget;
      while (currentElement && currentElement !== document.body) {
        if (currentElement === tooltipElement) {
          return;
        }
        currentElement = currentElement.parentNode;
      }
    }

    setTooltipVisible(false);
    setIsOverTooltip(false);
  };

  return (
    <div
      className="skill-focus-chart-wrapper"
      ref={chartRef}
      onMouseLeave={handleChartMouseLeave}>
      <h2 className="chart-title">Skill Focus</h2>

      <ResponsiveContainer width="100%" height={479}>
        <BarChart
          data={processedData}
          layout="vertical"
          barSize={25}
          barCategoryGap={12}>
          <CartesianGrid stroke="#e5e5e5" vertical horizontal={false} />

          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
            orientation="top"
            fontSize={11}
            stroke="#999"
            tickLine={false}
          />

          <YAxis
            type="category"
            dataKey="name"
            fontSize={11}
            stroke="#999"
            tickLine={false}
            axisLine={false}
            width={140}
            tick={renderYAxisTick}
          />

          <Bar dataKey="value" stackId="a" radius={[0, 4, 4, 0]}>
            {processedData.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.color}
                style={{ opacity: "0.8" }}
                onMouseOver={(e) => handleBarMouseOver(entry, index, e)}
                onMouseLeave={handleBarMouseLeave}
              />
            ))}
            <LabelList
              dataKey="value"
              content={renderCustomLabel}
              position="right"
            />
          </Bar>

          <Bar
            dataKey="remaining"
            stackId="a"
            radius={[0, 0, 0, 0]}
            fill={PROGRESS_BG}
          />
        </BarChart>
      </ResponsiveContainer>

      {tooltipVisible && tooltipData && (
        <div
          ref={tooltipRef}
          className="custom-tooltip"
          style={{
            position: "absolute",
            left: `${tooltipData.x}px`,
            top: `${tooltipData.y}px`,
            backgroundColor: "white",
            padding: "8px 12px",
            border: `2px solid ${tooltipData.color}`,
            borderRadius: "4px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            zIndex: 100,
            transform: "translateX(-50%)",
            pointerEvents: "auto",
            minWidth: "100px",
            maxWidth: "150px",
            minHeight: "34px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "4px",
              overflow: "hidden",
            }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: tooltipData.color,
                borderRadius: "2px",
                marginRight: "8px",
                flexShrink: 0,
              }}
            />
            <strong
              style={{
                fontSize: "12px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
              {tooltipData.name}
            </strong>
          </div>
          <div
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: tooltipData.color,
              textAlign: "center",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}>
            {tooltipData.value.toFixed(2)}%
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillFocusChart;
