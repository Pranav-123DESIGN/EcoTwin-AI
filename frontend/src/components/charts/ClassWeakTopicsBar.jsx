import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const ClassWeakTopicsBar = ({ distribution = {}, totalStudents = 1 }) => {
  const topics = [
    'Waste Management',
    'Water Conservation',
    'Energy Conservation',
    'Climate Change',
    'Biodiversity'
  ];

  const counts = topics.map((t) => distribution[t] || 0);

  const data = {
    labels: ['Waste', 'Water', 'Energy', 'Climate', 'Biodiversity'],
    datasets: [
      {
        label: 'Students Needing Reinforcement (<50%)',
        data: counts,
        backgroundColor: [
          'rgba(245, 158, 11, 0.7)',
          'rgba(20, 184, 166, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(244, 63, 94, 0.7)',
          'rgba(139, 92, 246, 0.7)',
        ],
        borderColor: [
          '#f59e0b',
          '#14b8a6',
          '#06b6d4',
          '#f43f5e',
          '#8b5cf6',
        ],
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#16352A',
        titleColor: '#FFFFFF',
        bodyColor: '#ECF5EF',
        borderColor: '#DCE9E1',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(22, 53, 42, 0.06)',
        },
        ticks: {
          color: '#16352A',
          font: {
            family: 'Plus Jakarta Sans, sans-serif',
            size: 11,
            weight: '600'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(22, 53, 42, 0.06)',
        },
        ticks: {
          color: '#527064',
          stepSize: 1,
          font: {
            size: 10
          }
        },
        min: 0,
        suggestedMax: Math.max(3, ...counts) + 1,
      }
    }
  };

  return (
    <div className="w-full h-56 sm:h-64">
      <Bar data={data} options={options} />
    </div>
  );
};
