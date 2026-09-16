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
        backgroundColor: 'rgba(16, 185, 129, 0.25)',
        borderColor: '#10b981',
        borderWidth: 2.5,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#10b981',
        pointRadius: 4,
      },
      {
        label: 'Proficiency Benchmark (75%)',
        data: [75, 75, 75, 75, 75],
        backgroundColor: 'rgba(6, 182, 212, 0.05)',
        borderColor: 'rgba(6, 182, 212, 0.4)',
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
          color: 'rgba(255, 255, 255, 0.08)',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.08)',
        },
        pointLabels: {
          color: '#cbd5e1',
          font: {
            family: 'Outfit',
            size: 11,
            weight: '600'
          },
        },
        ticks: {
          backdropColor: 'transparent',
          color: '#64748b',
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
          color: '#94a3b8',
          font: {
            family: 'Inter',
            size: 11
          },
          boxWidth: 12,
          padding: 12
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(16, 185, 129, 0.4)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
      }
    },
  };

  return (
    <div className="w-full h-64 sm:h-72">
      <Radar data={data} options={options} />
    </div>
  );
};
