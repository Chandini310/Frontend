import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

const API_BASE = "http://localhost:8081";

// ================= API =================

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body || {})
  });

  return res.json();
}

// ================= DASHBOARD =================

export default function Dashboard() {

  const navigate = useNavigate();

  const role =
    localStorage.getItem("role");

  const email =
    localStorage.getItem("email");

  const [activeTab, setActiveTab] =
    useState("");

  const [globalMessage, setGlobalMessage] =
    useState("");

  const [stats, setStats] =
    useState({
      total: 0,
      active: 0,
      completed: 0,
      paid: 0
    });

  // ================= BORROWER =================

  const [borrowForm, setBorrowForm] =
    useState({
      fullName: "",
      income: "",
      employmentStatus: "",
      creditScore: "",
      requestedAmount: "",
      tenureMonths: "",
      purpose: ""
    });

  const [myLoans, setMyLoans] =
    useState([]);

  // ================= LENDER =================

  const [pendingApps, setPendingApps] =
    useState([]);

  const [interestRates, setInterestRates] =
    useState({});

  // ================= INIT =================

  useEffect(() => {

    if (!role) {
      navigate("/login");
      return;
    }

    if (role === "borrower") {
      setActiveTab("borrow-apply");
    }

    if (role === "lender") {
      setActiveTab("lender-pending");
      loadPendingLoans();
    }

  }, []);

  // ================= LOAD LOANS =================

  useEffect(() => {

    if (
      role === "borrower" &&
      activeTab === "borrow-loans"
    ) {

      loadLoans();

    }

  }, [activeTab]);

  async function loadLoans() {

    try {

      const data =
        await apiGet(
          "/api/borrower/my-loans"
        );

      if (Array.isArray(data)) {

        setMyLoans(data);

        // Calculate stats

        let total =
          data.length;

        let active =
          data.filter(
            loan =>
              loan.status === "APPROVED"
          ).length;

        let completed =
          data.filter(
            loan =>
              loan.status === "COMPLETED"
          ).length;

        let paid = 0;

        data.forEach(loan => {

          if (
            loan.amount &&
            loan.remainingBalance !== null
          ) {

            paid +=
              loan.amount -
              loan.remainingBalance;

          }

        });

        setStats({
          total,
          active,
          completed,
          paid
        });

      }

    }
    catch (err) {

      console.error(err);

    }

  }

  async function loadPendingLoans() {

    try {

      const data =
        await apiGet(
          "/api/lender/applications"
        );

      setPendingApps(data);

    }
    catch (err) {

      console.error(err);

    }

  }

  // ================= LOGOUT =================

  function handleLogout() {

    localStorage.clear();

    navigate("/login");

  }

  // ================= APPLY LOAN =================

  async function handleBorrowFormSubmit(e) {

    e.preventDefault();

    const data =
      await apiPost(
        "/api/borrower/application",
        {
          borrowerName:
            borrowForm.fullName,

          amount:
            Number(
              borrowForm.requestedAmount
            ),

          income:
            Number(
              borrowForm.income
            ),

          employmentStatus:
            borrowForm.employmentStatus,

          creditScore:
            Number(
              borrowForm.creditScore
            ),

          tenureMonths:
            Number(
              borrowForm.tenureMonths
            ),

          purpose:
            borrowForm.purpose
        }
      );

    if (data) {

      setGlobalMessage(
        "Application Submitted"
      );

      setBorrowForm({
        fullName: "",
        income: "",
        employmentStatus: "",
        creditScore: "",
        requestedAmount: "",
        tenureMonths: "",
        purpose: ""
      });

    }

  }

  // ================= APPROVE =================

  async function handleApproveLoan(id) {

    const rate =
      interestRates[id];

    if (!rate) {

      alert(
        "Enter interest rate"
      );

      return;

    }

    await apiPost(
      `/api/lender/approve/${id}`,
      {
        interestRate:
          Number(rate)
      }
    );

    setGlobalMessage(
      "Loan Approved"
    );

    loadPendingLoans();

  }

  // ================= PAY EMI =================

  async function handlePayEmi(id) {

    await apiPost(
      `/api/borrower/pay-emi/${id}`
    );

    setGlobalMessage(
      "EMI Paid Successfully"
    );

    loadLoans();

  }

  // ================= APPLY UI =================
function renderBorrowApply() {

  return (

    <div className="apply-loan-container">

      <h2>
        Apply for Loan
      </h2>

      <form
        className="loan-form"
        onSubmit={handleBorrowFormSubmit}
      >

        <label>
          Full Name
        </label>

        <input
          type="text"
          placeholder="Enter full name"
          value={borrowForm.fullName}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              fullName: e.target.value
            })
          }
        />

        <label>
          Monthly Income
        </label>

        <input
          type="number"
          placeholder="Enter income"
          value={borrowForm.income}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              income: e.target.value
            })
          }
        />

        <label>
          Credit Score
        </label>

        <input
          type="number"
          placeholder="Enter credit score"
          value={borrowForm.creditScore}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              creditScore: e.target.value
            })
          }
        />

        <label>
          Loan Amount
        </label>

        <input
          type="number"
          placeholder="Enter amount"
          value={borrowForm.requestedAmount}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              requestedAmount: e.target.value
            })
          }
        />

        <label>
          Tenure (Months)
        </label>

        <input
          type="number"
          placeholder="Enter months"
          value={borrowForm.tenureMonths}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              tenureMonths: e.target.value
            })
          }
        />

        <label>
          Purpose
        </label>

        <textarea
          placeholder="Enter loan purpose"
          value={borrowForm.purpose}
          onChange={(e) =>
            setBorrowForm({
              ...borrowForm,
              purpose: e.target.value
            })
          }
        />

        <button
          type="submit"
          className="submit-loan-btn"
        >

          Submit Loan

        </button>

      </form>

    </div>

  );

}

  // ================= BORROW LOANS =================

function renderBorrowLoans() {

  return (

    <div>

      {/* ⭐ ADD HERE */}

      <div className="welcome-banner">

        <h2>
          Welcome to Loan Management Dashboard
        </h2>

        <p>
          Manage your loans easily and securely.
        </p>

      </div>

      {/* Existing stats */}

      <div className="stats-grid">

        <div className="stat-card">
          Total Loans: {stats.total}
        </div>

        <div className="stat-card">
          Active Loans: {stats.active}
        </div>

        <div className="stat-card">
          Completed: {stats.completed}
        </div>

        <div className="stat-card">
          Paid: ₹
          {stats.paid
            ? stats.paid.toFixed(2)
            : "0.00"}
        </div>

      </div>

        <h2>
          My Loans
        </h2>

        <table className="data-table">

          <thead>

            <tr>

              <th>ID</th>
              <th>Amount</th>
              <th>Status</th>
              <th>EMI</th>
              <th>Remaining</th>
              <th>Balance</th>
              <th>Pay</th>

            </tr>

          </thead>

          <tbody>

            {myLoans.map(
              (loan)=> (

              <tr key={loan.id}>

                <td>{loan.id}</td>

                <td>
                  {loan.amount}
                </td>

                <td>

  <span
    className={
      loan.status === "PENDING"
        ? "status pending"
        : loan.status === "APPROVED"
        ? "status approved"
        : "status completed"
    }
  >

    {loan.status}

  </span>

</td>
                <td>
                  {loan.emiAmount
                    ? loan.emiAmount.toFixed(2)
                    : "-"}
                </td>

                <td>
                  {loan.remainingMonths
                    ?? "-"}
                </td>

                <td>
                  {loan.remainingBalance
                    ? loan.remainingBalance.toFixed(2)
                    : "-"}
                </td>

                <td>

                  {loan.status ===
                    "APPROVED" && (

                    <button
                      onClick={()=>handlePayEmi(
                        loan.id
                      )}
                    >

                      Pay EMI

                    </button>

                  )}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    );

  }

  // ================= LENDER =================

  function renderLenderPending() {

    return (

      <div>

        <h2>
          Pending Applications
        </h2>

        <table className="data-table">

          <thead>

            <tr>

              <th>ID</th>
              <th>Name</th>
              <th>Amount</th>
              <th>Credit</th>
              <th>Interest</th>
              <th>Approve</th>

            </tr>

          </thead>

          <tbody>

            {pendingApps.map(
              (loan)=> (

              <tr key={loan.id}>

                <td>{loan.id}</td>

                <td>
                  {loan.borrowerName}
                </td>

                <td>
                  {loan.amount}
                </td>

                <td>
                  {loan.creditScore}
                </td>

                <td>

                  <input
                    type="number"
                    placeholder="%"
                    value={
                      interestRates[
                        loan.id
                      ] || ""
                    }
                    onChange={(e)=>
                      setInterestRates({
                        ...interestRates,
                        [loan.id]:
                          e.target.value
                      })
                    }
                  />

                </td>

                <td>

                  <button
                    onClick={()=>handleApproveLoan(
                      loan.id
                    )}
                  >

                    Approve

                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    );

  }

  // ================= SWITCH =================

  let content = null;

  if (role === "borrower") {

    if (activeTab === "borrow-apply")
      content =
        renderBorrowApply();

    if (activeTab === "borrow-loans")
      content =
        renderBorrowLoans();

  }

 if (role === "lender") {

  if (
    activeTab === "lender-pending"
  ) {

    content =
      renderLenderPending();

  }

}

  return (

    <div>

     <header className="navbar">

  <div className="logo">

    LoanApp

  </div>

  <nav className="nav-links">

    <span
      onClick={() =>
        setActiveTab("borrow-apply")
      }
    >

      Apply Loan

    </span>

    <span
      onClick={() =>
        setActiveTab("borrow-loans")
      }
    >

      My Loans

    </span>

    {role === "lender" && (

      <span
        onClick={() =>
          setActiveTab("lender-pending")
        }
      >

        Applications

      </span>

    )}

  </nav>

  <button
    className="logout-btn"
    onClick={handleLogout}
  >

    Logout

  </button>

</header>

   <aside className="dashboard-sidebar">

  {role === "borrower" && (

    <ul className="menu-list">

      <li
        className={
          activeTab === "borrow-apply"
            ? "menu-item active"
            : "menu-item"
        }
        onClick={() =>
          setActiveTab("borrow-apply")
        }
      >

        Apply Loan

      </li>

      <li
        className={
          activeTab === "borrow-loans"
            ? "menu-item active"
            : "menu-item"
        }
        onClick={() =>
          setActiveTab("borrow-loans")
        }
      >

        My Loans

      </li>

    </ul>

  )}

  {role === "lender" && (

    <ul className="menu-list">

      <li
        className="menu-item active"
        onClick={() =>
          setActiveTab("lender-pending")
        }
      >

        Pending Applications

      </li>

    </ul>

  )}

</aside>

     <main className="dashboard-main">

        {globalMessage && (

          <p>
            {globalMessage}
          </p>

        )}

        {content}

      </main>

    </div>

  );

}