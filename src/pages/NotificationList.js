import React, { useEffect, useState, useCallback } from 'react';
import { notificationService } from '../services/notificationService';

function NotificationList() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryMessage, setRetryMessage] = useState({ type: '', text: '' });

  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        size: 10,
        status: statusFilter || undefined,
        type: typeFilter || undefined
      };
      const data = await notificationService.getNotifications(params);
      
      if (data && data.content) {
        setNotifications(data.content);
        setTotalPages(data.totalPages || 1);
      } else {
        setNotifications(Array.isArray(data) ? data : []);
        setTotalPages(1);
      }
      setError(null);
    } catch (err) {
      // Fallback mock data if API is offline
      const mockData = [
        { id: 1, userId: 101, type: 'EMAIL', message: 'Welcome to our platform!', status: 'SENT', retryCount: 0, createdAt: '2026-07-08T00:10:00' },
        { id: 2, userId: 102, type: 'SMS', message: 'Your OTP code is 987654.', status: 'FAILED', retryCount: 2, createdAt: '2026-07-08T00:15:00' },
        { id: 3, userId: 103, type: 'PUSH', message: 'New message received.', status: 'PENDING', retryCount: 0, createdAt: '2026-07-08T00:20:00' },
        { id: 4, userId: 104, type: 'EMAIL', message: 'Invoice #1024 is ready.', status: 'RETRYING', retryCount: 1, createdAt: '2026-07-08T00:25:00' }
      ];
      
      let filtered = mockData;
      if (statusFilter) {
        filtered = filtered.filter(n => n.status === statusFilter);
      }
      if (typeFilter) {
        filtered = filtered.filter(n => n.type === typeFilter);
      }
      setNotifications(filtered);
      setTotalPages(1);
      setError("Note: Running with demo data. Backend API is offline.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleRetry = async (id) => {
    try {
      setRetryMessage({ type: '', text: '' });
      await notificationService.retryNotification(id);
      setRetryMessage({ type: 'success', text: `Retry initiated successfully for notification ID ${id}!` });
      fetchNotifications();
    } catch (err) {
      setRetryMessage({ type: 'danger', text: err.message || 'Failed to retry notification.' });
    }
  };

  return (
    <div>
      <h2 className="mb-4">Notifications List</h2>
      
      {error && <div className="alert alert-info py-2">{error}</div>}
      {retryMessage.text && (
        <div className={`alert alert-${retryMessage.type} alert-dismissible fade show`} role="alert">
          {retryMessage.text}
          <button type="button" className="btn-close" onClick={() => setRetryMessage({ type: '', text: '' })}></button>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4 shadow-sm bg-light">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-semibold">Filter by Status</label>
              <select 
                className="form-select" 
                value={statusFilter} 
                onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="SENT">SENT</option>
                <option value="FAILED">FAILED</option>
                <option value="RETRYING">RETRYING</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label fw-semibold">Filter by Type</label>
              <select 
                className="form-select" 
                value={typeFilter} 
                onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}
              >
                <option value="">All Types</option>
                <option value="EMAIL">EMAIL</option>
                <option value="SMS">SMS</option>
                <option value="PUSH">PUSH</option>
              </select>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <button className="btn btn-secondary w-100" onClick={() => { setStatusFilter(''); setTypeFilter(''); setPage(0); }}>
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>User ID</th>
                <th>Type</th>
                <th>Message</th>
                <th>Status</th>
                <th>Retry Count</th>
                <th>Created At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No notifications found.
                  </td>
                </tr>
              ) : (
                notifications.map((n) => (
                  <tr key={n.id}>
                    <td>{n.id}</td>
                    <td>{n.userId}</td>
                    <td>
                      <span className={`badge ${
                        n.type === 'EMAIL' ? 'bg-primary' :
                        n.type === 'SMS' ? 'bg-info text-dark' :
                        n.type === 'PUSH' ? 'bg-secondary' : 'bg-dark'
                      }`}>
                        {n.type}
                      </span>
                    </td>
                    <td className="text-wrap" style={{ maxWidth: '300px' }}>{n.message}</td>
                    <td>
                      <span className={`badge ${
                        n.status === 'SENT' ? 'bg-success' : 
                        n.status === 'FAILED' ? 'bg-danger' : 
                        n.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-info text-dark'
                      }`}>
                        {n.status}
                      </span>
                    </td>
                    <td>{n.retryCount}</td>
                    <td>{new Date(n.createdAt).toLocaleString()}</td>
                    <td>
                      {n.status === 'FAILED' ? (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleRetry(n.id)}>
                          Retry
                        </button>
                      ) : (
                        <span className="text-muted small">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="mt-4">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage(p => Math.max(0, p - 1))}>
                Previous
              </button>
            </li>
            {[...Array(totalPages).keys()].map((p) => (
              <li key={p} className={`page-item ${page === p ? 'active' : ''}`}>
                <button className="page-link" onClick={() => setPage(p)}>
                  {p + 1}
                </button>
              </li>
            ))}
            <li className={`page-item ${page === totalPages - 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}>
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}

export default NotificationList;
