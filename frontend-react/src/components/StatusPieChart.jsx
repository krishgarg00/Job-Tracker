import { useEffect, useRef } from "react";
import {
  ArcElement,
  Chart,
  Legend,
  PieController,
  Tooltip,
} from "chart.js";

Chart.register(PieController, ArcElement, Tooltip, Legend);

export default function StatusPieChart({ counts }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const total =
    counts.Applied + counts.Interview + counts.Offer + counts.Rejected;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || total === 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return;
    }

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(canvas, {
      type: "pie",
      data: {
        labels: ["Applied", "Interview", "Offer", "Rejected"],
        datasets: [
          {
            data: [
              counts.Applied,
              counts.Interview,
              counts.Offer,
              counts.Rejected,
            ],
            backgroundColor: ["#ffc107", "#0d6efd", "#198754", "#dc3545"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              padding: 18,
              usePointStyle: true,
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [counts.Applied, counts.Interview, counts.Offer, counts.Rejected, total]);

  if (total === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-secondary mb-0">
          No applications yet to show in the chart.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto" style={{ maxWidth: "320px" }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
