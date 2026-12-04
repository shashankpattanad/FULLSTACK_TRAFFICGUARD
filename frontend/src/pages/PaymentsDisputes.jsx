import React, { useEffect, useState } from "react";
import { CheckCircle, CreditCard, Download, MessageSquareWarning } from "lucide-react";
import api, { getAuthUser } from "../services/api";

function PaymentsDisputes() {
  const user = getAuthUser();
  const isAdmin = user?.role === "admin";

  const [challans, setChallans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("UPI");

  const [disputeForm, setDisputeForm] = useState({
    challanId: "",
    reason: "Wrong Vehicle Captured",
    description: "",
  });

  const [adminRemarkMap, setAdminRemarkMap] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [cRes, pRes, dRes] = await Promise.all([
        api.get("/challans"),
        api.get("/payments"),
        api.get("/disputes"),
      ]);
      setChallans(cRes.data);
      setPayments(pRes.data);
      setDisputes(dRes.data);

      const disputable = cRes.data.filter(
        (c) => c.status === "Pending" || c.status === "Disputed"
      );
      if (disputable.length > 0 && !disputeForm.challanId) {
        setDisputeForm((prev) => ({ ...prev, challanId: disputable[0]._id }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load payments & disputes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSimulatePayment = async (challanId) => {
    setError("");
    setMessage("");
    try {
      const res = await api.post("/payments/simulate", {
        challanId,
        paymentMethod,
      });
      setMessage(
        `Simulated payment successful! Receipt ${res.data.receiptNumber} generated.`
      );
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Payment simulation failed.");
    }
  };

  const handleVerifyPayment = async (paymentId) => {
    setError("");
    setMessage("");
    try {
      await api.patch(`/payments/${paymentId}/verify`);
      setMessage("Payment verified by admin.");
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to verify payment.");
    }
  };

  const downloadReceipt = (payment) => {
    const lines = [
      "==============================================",
      "       TRAFFICGUARD - DIGITAL RECEIPT         ",
      "   (Academic Prototype / Simulated Payment)   ",
      "==============================================",
      `Receipt Number : ${payment.receiptNumber}`,
      `Transaction ID : ${payment.transactionId}`,
      `Payment Date   : ${new Date(payment.paidAt).toLocaleString()}`,
      `Payment Method : ${payment.paymentMethod}`,
      `Payment Status : ${payment.status}`,
      "----------------------------------------------",
      `Challan ID     : ${payment.challan?.challanId || "-"}`,
      `Vehicle Number : ${payment.challan?.vehicle?.registrationNumber || "-"}`,
      `Violation      : ${payment.challan?.violationType || "-"}`,
      `Location       : ${payment.challan?.location || "-"}`,
      `Amount Paid    : Rs. ${payment.amount}`,
      "==============================================",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${payment.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post("/disputes", disputeForm);
      setMessage("Dispute submitted successfully! Status set to Pending.");
      setDisputeForm((prev) => ({ ...prev, description: "" }));
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit dispute.");
    }
  };

  const handleReviewDispute = async (disputeId, status) => {
    setError("");
    setMessage("");
    try {
      await api.patch(`/disputes/${disputeId}`, {
        status,
        adminRemarks: adminRemarkMap[disputeId] || "",
      });
      setMessage(`Dispute marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update dispute.");
    }
  };

  const pendingChallans = challans.filter(
    (c) => c.status === "Pending" || c.status === "Disputed"
  );

  return (
    <div className="page-content">
      <h1>Payments & Disputes</h1>
      <p>
        Simulate fine payments, download digital receipts, view transaction history, and
        submit or review challan disputes.
      </p>

      {message && (
        <div className="stat-card">
          <p className="success-msg">{message}</p>
        </div>
      )}
      {error && (
        <div className="stat-card">
          <p className="error">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="stat-card">Loading payments and disputes...</div>
      ) : (
        <>
          {/* Section 1: Pending Fines & Simulated Payment */}
          <div className="stat-card">
            <div className="stat-top">
              <h3>
                <CreditCard size={18} /> Pending Fines (Simulated Payment)
              </h3>
              <div className="inline-select">
                <label>Method:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="UPI">UPI</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>
            </div>

            {pendingChallans.length === 0 ? (
              <p className="muted">All fines are settled! No pending payments.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Challan ID</th>
                      <th>Vehicle</th>
                      <th>Violation</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingChallans.map((c) => (
                      <tr key={c._id}>
                        <td><strong>{c.challanId}</strong></td>
                        <td>{c.vehicle?.registrationNumber}</td>
                        <td>{c.violationType}</td>
                        <td>₹{c.fineAmount}</td>
                        <td>
                          <span className={`badge badge-${c.status.toLowerCase()}`}>
                            {c.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-small"
                            onClick={() => handleSimulatePayment(c._id)}
                          >
                            Simulate Pay ₹{c.fineAmount}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 2: Payment Transaction History & Digital Receipts */}
          <div className="stat-card">
            <h3>Payment Transaction History & Digital Receipts</h3>
            {payments.length === 0 ? (
              <p className="muted">No payment transactions recorded yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Receipt No</th>
                      <th>Challan</th>
                      <th>Method</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p._id}>
                        <td><strong>{p.receiptNumber}</strong></td>
                        <td>
                          {p.challan?.challanId} ({p.challan?.vehicle?.registrationNumber})
                        </td>
                        <td>{p.paymentMethod}</td>
                        <td>₹{p.amount}</td>
                        <td>
                          <span className={`badge badge-${p.status.toLowerCase()}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="action-cell">
                          <button
                            type="button"
                            className="btn-small btn-secondary"
                            onClick={() => downloadReceipt(p)}
                          >
                            <Download size={14} /> Receipt
                          </button>
                          {isAdmin && p.status !== "Verified" && (
                            <button
                              type="button"
                              className="btn-small"
                              onClick={() => handleVerifyPayment(p._id)}
                            >
                              <CheckCircle size={14} /> Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 3: Submit a Dispute (Owner) + Track & Review Disputes */}
          <div className="grid-2">
            {!isAdmin && (
              <div className="stat-card">
                <h3>
                  <MessageSquareWarning size={18} /> Submit a Dispute
                </h3>
                {pendingChallans.length === 0 ? (
                  <p className="muted">No unpaid challans available to dispute.</p>
                ) : (
                  <form onSubmit={handleSubmitDispute} className="stack-form">
                    <label>Select Challan</label>
                    <select
                      value={disputeForm.challanId}
                      onChange={(e) =>
                        setDisputeForm({ ...disputeForm, challanId: e.target.value })
                      }
                      required
                    >
                      {pendingChallans.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.challanId} — {c.violationType} (₹{c.fineAmount})
                        </option>
                      ))}
                    </select>

                    <label>Reason</label>
                    <select
                      value={disputeForm.reason}
                      onChange={(e) =>
                        setDisputeForm({ ...disputeForm, reason: e.target.value })
                      }
                    >
                      <option value="Wrong Vehicle Captured">
                        Wrong Vehicle Captured
                      </option>
                      <option value="Duplicate Challan">Duplicate Challan</option>
                      <option value="Incorrect Location / Time">
                        Incorrect Location / Time
                      </option>
                      <option value="No Violation Occurred">
                        No Violation Occurred
                      </option>
                    </select>

                    <label>Details</label>
                    <textarea
                      rows="3"
                      placeholder="Explain why this challan is incorrect..."
                      value={disputeForm.description}
                      onChange={(e) =>
                        setDisputeForm({ ...disputeForm, description: e.target.value })
                      }
                      required
                    />

                    <button type="submit">Submit Dispute</button>
                  </form>
                )}
              </div>
            )}

            <div className="stat-card" style={isAdmin ? { gridColumn: "1 / -1" } : {}}>
              <h3>Dispute Status Tracker</h3>
              {disputes.length === 0 ? (
                <p className="muted">No disputes submitted yet.</p>
              ) : (
                <div className="list-stack">
                  {disputes.map((d) => (
                    <div key={d._id} className="dispute-item">
                      <div className="stat-top">
                        <strong>
                          Challan {d.challan?.challanId} — {d.reason}
                        </strong>
                        <span
                          className={`badge badge-${d.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <p>{d.description}</p>
                      {d.adminRemarks && (
                        <p className="muted">Admin Remarks: {d.adminRemarks}</p>
                      )}

                      {isAdmin && (
                        <div className="admin-dispute-box">
                          <input
                            type="text"
                            placeholder="Add admin remarks..."
                            value={adminRemarkMap[d._id] || ""}
                            onChange={(e) =>
                              setAdminRemarkMap({
                                ...adminRemarkMap,
                                [d._id]: e.target.value,
                              })
                            }
                          />
                          <div className="card-actions">
                            <button
                              type="button"
                              className="btn-small btn-secondary"
                              onClick={() =>
                                handleReviewDispute(d._id, "Under Review")
                              }
                            >
                              Under Review
                            </button>
                            <button
                              type="button"
                              className="btn-small"
                              onClick={() => handleReviewDispute(d._id, "Approved")}
                            >
                              Approve (Cancel Fine)
                            </button>
                            <button
                              type="button"
                              className="btn-small btn-danger"
                              onClick={() => handleReviewDispute(d._id, "Rejected")}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default PaymentsDisputes;
