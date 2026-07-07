import React, { useState } from 'react';
import { notificationService } from '../services/notificationService';

function CreateNotification() {
  const [formData, setFormData] = useState({
    userId: '',
    type: 'EMAIL',
    message: '',
    scheduleTime: ''
  });
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', text: '' });
    
    const form = e.currentTarget;
    if (form.checkValidity() === false || !formData.userId || !formData.message) {
      e.stopPropagation();
      setValidated(true);
      setAlert({ type: 'danger', text: 'Please fill out all required fields correctly.' });
      return;
    }

    if (formData.scheduleTime) {
      const selectedTime = new Date(formData.scheduleTime);
      const currentTime = new Date();
      if (selectedTime < currentTime) {
        setAlert({ type: 'danger', text: 'Schedule time cannot be in the past.' });
        return;
      }
    }

    setValidated(true);
    setSubmitting(true);

    try {
      const payload = {
        userId: parseInt(formData.userId, 10),
        type: formData.type,
        message: formData.message,
        scheduleTime: formData.scheduleTime ? `${formData.scheduleTime}:00` : null
      };

      await notificationService.createNotification(payload);
      
      setAlert({
        type: 'success',
        text: 'Notification created successfully!'
      });
      // Reset form
      setFormData({
        userId: '',
        type: 'EMAIL',
        message: '',
        scheduleTime: ''
      });
      setValidated(false);
    } catch (err) {
      setAlert({
        type: 'danger',
        text: err.message || 'An error occurred while creating the notification.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-6">
        <div className="card shadow-sm">
          <div className="card-header bg-dark text-white py-3">
            <h4 className="card-title mb-0">Create Notification</h4>
          </div>
          <div className="card-body p-4">
            {alert.text && (
              <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
                {alert.text}
                <button type="button" className="btn-close" onClick={() => setAlert({ type: '', text: '' })}></button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className={validated ? 'was-validated' : ''}>
              {/* User ID Field */}
              <div className="mb-3">
                <label htmlFor="userId" className="form-label fw-semibold">User ID <span className="text-danger">*</span></label>
                <input
                  type="number"
                  className="form-control"
                  id="userId"
                  name="userId"
                  placeholder="e.g. 101"
                  value={formData.userId}
                  onChange={handleChange}
                  required
                  min="1"
                />
                <div className="invalid-feedback">
                  Please provide a valid User ID (positive number).
                </div>
              </div>

              {/* Notification Type Field */}
              <div className="mb-3">
                <label htmlFor="type" className="form-label fw-semibold">Notification Type <span className="text-danger">*</span></label>
                <select
                  className="form-select"
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="EMAIL">EMAIL</option>
                  <option value="SMS">SMS</option>
                  <option value="PUSH">PUSH</option>
                </select>
                <div className="invalid-feedback">
                  Please select a notification type.
                </div>
              </div>

              {/* Message Field */}
              <div className="mb-3">
                <label htmlFor="message" className="form-label fw-semibold">Message <span className="text-danger">*</span></label>
                <textarea
                  className="form-control"
                  id="message"
                  name="message"
                  rows="4"
                  placeholder="Enter notification content here..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
                <div className="invalid-feedback">
                  Please enter a message.
                </div>
              </div>

              {/* Schedule Time Field */}
              <div className="mb-4">
                <label htmlFor="scheduleTime" className="form-label fw-semibold">Schedule Time</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  id="scheduleTime"
                  name="scheduleTime"
                  value={formData.scheduleTime}
                  onChange={handleChange}
                  min={getMinDateTime()}
                />
                <div className="form-text text-muted">
                  Leave empty to send immediately.
                </div>
              </div>

              {/* Submit Button */}
              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating...
                    </>
                  ) : (
                    'Create Notification'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateNotification;
