import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export const TopicMasteryRadar = ({ knowledge = {} }) => {
  const topics = [
    'Waste Management',
    'Water Conservation',
    'Energy Conservation',
    'Climate Change',
    'Biodiversity'
  ];

  const studentScores = topics.map((t) => knowledge[t] || 40);

  const data = {
    labels: ['Waste', 'Water', 'Energy', 'Climate', 'Biodiversity'],
    datasets: [
      {
        label: 'My Mastery (%)',
        data: studentScores,
        backgroundColor: 'rgba(22, 163, 74, 0.18)',
        borderColor: '#16A34A',
        borderWidth: 2.5,
        pointBackgroundColor: '#16A34A',
        pointBorderColor: '#FFFFFF',
        pointHoverBackgroundColor: '#FFFFFF',
        pointHoverBorderColor: '#16A34A',
        pointRadius: 4.5,
        pointHoverRadius: 6,
      },
      {
        label: 'Proficiency Benchmark (75%)',
        data: [75, 75, 75, 75, 75],
        backgroundColor: 'rgba(2, 132, 199, 0.04)',
        borderColor: 'rgba(2, 132, 199, 0.45)',
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointRadius: 0,
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: {
          color: 'rgba(22, 53, 42, 0.08)',
        },
        grid: {
          color: 'rgba(22, 53, 42, 0.08)',
        },
        pointLabels: {
          color: '#16352A',
          font: {
            family: 'Outfit',
            size: 11,
            weight: '600'
          },
        },
        ticks: {
          backdropColor: 'transparent',
          color: '#7A998B',
          stepSize: 25,
          font: {
            size: 9
          }
        },
        min: 0,
        max: 100,
      },
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#527064',
          font: {
            family: 'Inter',
            size: 11
          },
          boxWidth: 12,
          padding: 16
        }
      },
      tooltip: {
        backgroundColor: '#FFFFFF',
        titleColor: '#16352A',
        bodyColor: '#527064',
        borderColor: '#DCE9E1',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        usePointStyle: true,
      }
    }
  };

  return (
    <div className="w-full h-64 sm:h-72">
      <Radar data={data} options={options} />
    </div>
  );
};
