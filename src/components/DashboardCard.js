import React from 'react';

function DashboardCard({ title, value, bgClass = 'bg-primary', textClass = 'text-white' }) {
  return (
    <div className={`card ${bgClass} ${textClass} h-100 shadow-sm border-0`}>
      <div className="card-body d-flex flex-column justify-content-between p-4">
        <h6 className="card-title text-uppercase mb-3 opacity-75 fw-semibold">{title}</h6>
        <h2 className="display-5 fw-bold mb-0">{value}</h2>
      </div>
    </div>
  );
}

export default DashboardCard;
