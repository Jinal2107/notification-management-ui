import React, { useEffect, useState } from 'react';
import { notificationService } from '../services/notificationService';
import DashboardCard from '../components/DashboardCard';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

// Register ChartJS modules
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function Dashboard() {
  const [stats, setStats] = useState({
    totalNotifications: 0,
    sentCount: 0,
    failedCount: 0,
    retryCount: 0,
    typeWiseStatistics: { EMAIL: 0, SMS: 0, PUSH: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await notificationService.getDashboardData();
        setStats({
          totalNotifications: data.totalNotifications ?? 0,
          sentCount: data.sentCount ?? 0,
          failedCount: data.failedCount ?? 0,
          retryCount: data.retryCount ?? 0,
          typeWiseStatistics: data.typeWiseStatistics || { EMAIL: 0, SMS: 0, PUSH: 0 }
        });
        setError(null);
      } catch (err) {
        // Fallback mock data if API is offline
        setStats({
          totalNotifications: 150,
          sentCount: 95,
          failedCount: 40,
          retryCount: 15,
          typeWiseStatistics: { EMAIL: 75, SMS: 45, PUSH: 30 }
        });
        setError("Unable to connect to the backend Dashboard API. Displaying demo data.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const pieData = {
    labels: ['Sent', 'Failed', 'Other (Pending/Retrying)'],
    datasets: [
      {
        data: [
          stats.sentCount, 
          stats.failedCount, 
          Math.max(0, stats.totalNotifications - (stats.sentCount + stats.failedCount))
        ],
        backgroundColor: ['#28a745', '#dc3545', '#6c757d'],
        borderWidth: 1,
      },
    ],
  };

  const barData = {
    labels: ['EMAIL', 'SMS', 'PUSH'],
    datasets: [
      {
        label: 'Notifications count by Type',
        data: [
          stats.typeWiseStatistics?.EMAIL || 0, 
          stats.typeWiseStatistics?.SMS || 0, 
          stats.typeWiseStatistics?.PUSH || 0
        ],
        backgroundColor: ['#0d6efd', '#6f42c1', '#17a2b8'],
      },
    ],
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">Dashboard</h2>
      {error && <div className="alert alert-warning py-2 mb-4">{error}</div>}

      {/* Metric Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <DashboardCard 
            title="Total Notifications" 
            value={stats.totalNotifications} 
            bgClass="bg-primary" 
          />
        </div>
        <div className="col-md-3">
          <DashboardCard 
            title="Sent" 
            value={stats.sentCount} 
            bgClass="bg-success" 
          />
        </div>
        <div className="col-md-3">
          <DashboardCard 
            title="Failed" 
            value={stats.failedCount} 
            bgClass="bg-danger" 
          />
        </div>
        <div className="col-md-3">
          <DashboardCard 
            title="Retry Count" 
            value={stats.retryCount} 
            bgClass="bg-warning" 
            textClass="text-dark"
          />
        </div>
      </div>

      {/* Charts */}
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body p-4">
              <h5 className="card-title mb-4 fw-semibold text-muted">Status Distribution</h5>
              <div className="d-flex justify-content-center" style={{ height: '300px' }}>
                <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body p-4">
              <h5 className="card-title mb-4 fw-semibold text-muted">Notification Type Chart</h5>
              <div className="d-flex justify-content-center" style={{ height: '300px' }}>
                <Bar 
                  data={barData} 
                  options={{ 
                    responsive: true, 
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
