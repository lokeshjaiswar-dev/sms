import React, { useState, useEffect } from 'react';
import { getMyBills, payBill, getBillStats } from '../services/billService';
import './Bills.css';

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payingBill, setPayingBill] = useState(null);

  useEffect(() => {
    fetchBills();
    fetchStats();
  }, []);

  const fetchBills = async () => {
    try {
      const response = await getMyBills();
      setBills(response.bills);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await getBillStats();
      setStats(response.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handlePayBill = async (billId) => {
    setPayingBill(billId);
    try {
      await payBill(billId);
      // Refresh bills and stats
      await fetchBills();
      await fetchStats();
    } catch (error) {
      alert(error.message || 'Payment failed');
    } finally {
      setPayingBill(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', text: 'Pending' },
      paid: { class: 'status-paid', text: 'Paid' },
      overdue: { class: 'status-overdue', text: 'Overdue' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  if (loading) {
    return <div className="loading">Loading bills...</div>;
  }

  return (
    <div className="bills-page">
      <div className="bills-header">
        <h1>💰 My Bills</h1>
        {stats && (
          <div className="stats-cards">
            <div className="stat-card">
              <h3>Total Bills</h3>
              <p className="stat-number">{stats.totalBills}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number pending">{stats.pendingBills}</p>
            </div>
            <div className="stat-card">
              <h3>Paid</h3>
              <p className="stat-number paid">{stats.paidBills}</p>
            </div>
            <div className="stat-card">
              <h3>Pending Amount</h3>
              <p className="stat-number amount">₹{stats.totalPendingAmount}</p>
            </div>
          </div>
        )}
      </div>

      <div className="bills-list">
        {bills.length === 0 ? (
          <div className="no-bills">
            <h3>No bills found</h3>
            <p>You don't have any bills at the moment.</p>
          </div>
        ) : (
          bills.map((bill) => (
            <div key={bill._id} className="bill-card">
              <div className="bill-header">
                <h3 className="bill-type">{bill.type.toUpperCase()} BILL</h3>
                {getStatusBadge(bill.status)}
              </div>
              
              <div className="bill-details">
                <div className="bill-amount">
                  <span className="amount">₹{bill.amount}</span>
                </div>
                
                <div className="bill-info">
                  <div className="info-item">
                    <span className="label">Due Date:</span>
                    <span className="value">{formatDate(bill.dueDate)}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Month:</span>
                    <span className="value">{bill.month}</span>
                  </div>
                  {bill.description && (
                    <div className="info-item">
                      <span className="label">Description:</span>
                      <span className="value">{bill.description}</span>
                    </div>
                  )}
                  {bill.paymentDate && (
                    <div className="info-item">
                      <span className="label">Paid On:</span>
                      <span className="value">{formatDate(bill.paymentDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              {bill.status === 'pending' && (
                <div className="bill-actions">
                  <button
                    onClick={() => handlePayBill(bill._id)}
                    disabled={payingBill === bill._id}
                    className="pay-button"
                  >
                    {payingBill === bill._id ? 'Processing...' : 'Pay Now'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Bills;