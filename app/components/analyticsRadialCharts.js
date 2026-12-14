"use client";
import  {React,useState} from "react";
import "../styles/scss/components/dashboardCompletionRadialCharts.scss"
import { useTheme } from './themeContent';
import {
    Chart as chartjs,
    CategoryScale,
    LinearScale,
    Title,
    Tooltip,
    Legend,
    ArcElement,

} from "chart.js";
import { Doughnut } from "react-chartjs-2";
const RadialCharts = () => {
    chartjs.register(
        CategoryScale,
        ArcElement,
        LinearScale,
        Title,
        Tooltip,
        Legend
    );
    const [circleSize, setCircleSize] = useState(0);
    const { theme, toggleTheme } = useTheme();
    const data = {
        datasets: [
            {
                label:"Topic 1",
                data: [60,],
                backgroundColor: ["#8979FF","#8979FF1A"],
                    circumference: (ctx) => {
                    const datapoints =ctx.chart.data.datasets.map((datapoint, index) => {
                        return  datapoint?.data[0];
                    })
                    const maxValue = Math.max(...datapoints)
                    return ctx.dataset?.data[0] / maxValue * 270;
                    },
                borderWidth:0,
            },
            {
                label:"Topic 2",
                data: [40,],
                backgroundColor: ["#FF928A","#FF928A1A"],
                circumference: (ctx) =>{
                    const datapoints =ctx.chart.data.datasets.map((datapoint, index) => {
                        return datapoint?.data[0];
                    })
                    const maxValue = Math.max(...datapoints)
                    return ctx.dataset?.data[0] / maxValue * 270;
                },
                borderWidth:0,
            },
            {
                label: "Topic 3",
                data: [20,],
                backgroundColor: ["#3CC3DF","#3CC3DF1A"],
                circumference: (ctx) => {
                    const datapoints = ctx.chart.data.datasets.map((datapoint, index) => {
                        return datapoint?.data[0];
                    })
                    const maxValue = Math.max(...datapoints)
                    return ctx.dataset?.data[0] / maxValue * 270;
                },
                // circumference: (ctx) => {
                //     const datapoints = ctx.chart.data.datasets.map(d => d.data[0]);
                //     const maxValue = Math.max(...datapoints);
                //     const percentage = ctx.dataset?.data[0] / 100; 
                //     return percentage * 270;
                // },
                borderWidth:0,
            },
        ],
    }

        const labelsRadialBar = {
            id: 'labelsRadialBar',
            afterDatasetsDraw(chartjs, args, pluginOptions) {
                const { ctx, data, scales } = chartjs;
                ctx.save();
                ctx.font = '10px';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = theme === 'dark'? '#E1E1E1':'#00000080';
                for (let i = 0; i < data.datasets.length; i++) {
                    const outerRadius = chartjs.getDatasetMeta(i).controller.
                        outerRadius;
                    const innerRadius = chartjs.getDatasetMeta(i).controller.
                        innerRadius;
                    const width = outerRadius - innerRadius;
                    const xPos = chartjs.getDatasetMeta(i)?.data[0]?.x;
                    const yPos = chartjs.getDatasetMeta(i)?.data[0]?.y;
                    ctx.fillText(data.datasets[i].label, xPos - 5, yPos - innerRadius - (width / 2));
                }
            }
        }

    const rotatedLables = {
        id: "rotatedLables",
        afterDatasetsDraw(chart, args, plugins) {
            const { ctx, data,chartArea:{top,bottom,left,right,width,height} } = chart;
            const datapoints = data.datasets.map((datapoint, index) => {
                return datapoint.data[0];
            })
            const increment=8;
            const labelArray=Array.from({length:7},(_, index)=>increment*index);
            const anglePosition=[-90,-45,0,45,90,135,180];
            const centerX = chart.getDatasetMeta(0)?.data[0]?.x;
            const centerY = chart.getDatasetMeta(0)?.data[0]?.y;
            const outerRadius = chart.getDatasetMeta(0)?.data[0].outerRadius;
            setCircleSize(outerRadius * 2+8);
            const labelPosition=anglePosition.map((angle)=>{
                const angleRad= (angle* Math.PI)/180;
                const X=centerX+(outerRadius+9)* Math.cos(angleRad);
                const Y=centerY+(outerRadius+11)* Math.sin(angleRad);
                return {X,Y};
            });
            labelArray.forEach((label,index) => {
                ctx.save();
                ctx.textAlign='center';
                ctx.fillStyle= (theme=== 'dark'? '#E1E1E1':'#00000080');
                ctx.fillText(label,labelPosition[index].X,labelPosition[index].Y);
            });

        }
    }

    const radialLinesPlugin = {
        id: "radialLinesPlugin",
        afterDatasetsDraw(chart) {
          const { ctx, getDatasetMeta } = chart;
          const centerX = chart.getDatasetMeta(0)?.data[0].x;
          const centerY = chart.getDatasetMeta(0)?.data[0].y;
          const outerRadius = chart.getDatasetMeta(0)?.data[0].outerRadius;
          ctx.save();
          ctx.lineWidth = 1;
          const angles = [0, 45, 90,135,180,270, 315, 360];
          angles.forEach((angle) => {
            const radian = (angle * Math.PI) / 180; 
            const xEnd = centerX + (outerRadius+5) * Math.cos(radian);
            const yEnd = centerY + (outerRadius+5 ) * Math.sin(radian);
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            if (angle === 180 || angle === 270) {
                ctx.setLineDash([]);
                ctx.strokeStyle = theme=== 'dark'? '#E1E1E1':'#00000080'; 
            } else {
                ctx.setLineDash([1, 2]);
                ctx.strokeStyle = theme === 'dark'? '#E1E1E1':'#00000080';
            }
            ctx.lineTo(xEnd, yEnd);
            ctx.stroke();
          });
          ctx.restore();
        },
    };
    
    const dataBackgroundShadow = {
        id: "databackgroundshadow",
        beforeDatasetsDraw(chart, args, plugins) {
            const { ctx, data } = chart;
            ctx.save();
    
            data.datasets.forEach((dataset, index) => {
                const centerX = chart.getDatasetMeta(index).data[0].x;
                const centerY = chart.getDatasetMeta(index).data[0].y;
                const innerRadius = chart.getDatasetMeta(index).data[0].innerRadius;
                const outerRadius = chart.getDatasetMeta(index).data[0].outerRadius;
                const backgroundColor = dataset.backgroundColor[1];
                ctx.beginPath();
                ctx.fillStyle = backgroundColor;
                ctx.arc(centerX, centerY, outerRadius, -Math.PI / 2, Math.PI); 
                ctx.arc(centerX, centerY, innerRadius, Math.PI, -Math.PI / 2, true);
    
                ctx.closePath();
                ctx.fill();
            });
    
            ctx.restore();
        },
    };
    const gapBetweenData = {
        id: "gapbetweendata",
        beforeDatasetsDraw(chart, args, plugins) {
            const { ctx, data } = chart;
            ctx.save();
            data.datasets.forEach((dataset, index) => {
                const meta = chart.getDatasetMeta(index);
                if (!meta || !meta.data.length) return;
                const centerX = chart.getDatasetMeta(index).data[0].x;
                const centerY = chart.getDatasetMeta(index).data[0].y;
                meta.data.forEach((arc) => {
                    arc.innerRadius += 5;
                });
            });
            ctx.restore();
        }
    };
    const config = {
        type: 'doughnut',
        data: data,
        options: {
            cutout: "30%",
            responsive: true,
            maintainAspectRatio: false,
            radius:'77%', 
        },
        plugins: [labelsRadialBar, rotatedLables,radialLinesPlugin,gapBetweenData,dataBackgroundShadow,]
    }
    return (
        <div className="dashboard-lessons-completed-chart-main-container" >
            {theme?(
            <div className="radial-bar-circle">
              
                <Doughnut className="radial-chart-wrapper" 
                    data={config.data} 
                    options={config.options} 
                    plugins={config.plugins} 
                />    
                  <div className="radisu"
                  style={{
                    width: `${circleSize}px`,
                    height: `${circleSize}px`,
                  }}>
                </div>
                
            </div>
            ):(
                <></>
            )}
        </div >
    )
}
export default RadialCharts;