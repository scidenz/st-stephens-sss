import React from "react";
import { supabase } from "./supabase";
import ContactMessages from "./ContactMessages";
import {
  LayoutDashboard,
  ClipboardList,
  Mail,
  GraduationCap,
  School,
  LogOut,
  Search,
  RefreshCw,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  ChevronRight,
  X,
} from "lucide-react";

const OFFICE_EMAIL = "klausesciden@gmail.com";

const STATUSES = ["Pending", "Under Review", "Accepted", "Rejected"];

export default function AdmissionsDashboard() {
  const [applications, setApplications] = React.useState([]);
  const [unreadApplicationCount, setUnreadApplicationCount] = React.useState(0);
  const [contactMessageCount, setContactMessageCount] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("All");
  const [selectedApplication, setSelectedApplication] = React.useState(null);
  const [updatingId, setUpdatingId] = React.useState(null);
  const [activeView, setActiveView] = React.useState("overview");
  const [unreadMessageCount, setUnreadMessageCount] = React.useState(0);

  React.useEffect(() => {
    loadApplications();
    loadUnreadMessageCount();
  }, []);

  async function loadApplications() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || user.email !== OFFICE_EMAIL) {
      setError("You are not authorised to access this dashboard.");
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("admission_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError("Applications could not be loaded. Please try again.");
    } else {
      setApplications(data || []);

      const unreadCount = (data || []).filter(
        (application) => !application.read_at,
      ).length;

      setUnreadApplicationCount(unreadCount);
    }

    const { count, error: messageCountError } = await supabase
      .from("contact_messages")
      .select("*", { count: "exact", head: true });

    if (messageCountError) {
      console.error("Could not load contact message count:", messageCountError);
    } else {
      setContactMessageCount(count || 0);
    }

    setLoading(false);
  }

  async function openApplication(application) {
    setSelectedApplication(application);
    setActiveView("applications");

    if (application.read_at) return;

    const readAt = new Date().toISOString();

    const { error } = await supabase
      .from("admission_applications")
      .update({ read_at: readAt })
      .eq("id", application.id);

    if (error) {
      setError(error.message);
      return;
    }

    setApplications((previous) =>
      previous.map((item) =>
        item.id === application.id ? { ...item, read_at: readAt } : item,
      ),
    );

    setUnreadApplicationCount((previous) => Math.max(0, previous - 1));

    setSelectedApplication({ ...application, read_at: readAt });
  }

  async function updateStatus(id, newStatus) {
    setUpdatingId(id);
    setError("");

    const { error: updateError } = await supabase
      .from("admission_applications")
      .update({ status: newStatus })
      .eq("id", id);

    if (updateError) {
      setError("The application status could not be updated.");
    } else {
      setApplications((current) =>
        current.map((application) =>
          application.id === id
            ? { ...application, status: newStatus }
            : application,
        ),
      );

      setSelectedApplication((current) =>
        current?.id === id ? { ...current, status: newStatus } : current,
      );
    }

    setUpdatingId(null);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/st-stephens-sss/office";
  }

  async function loadUnreadMessageCount() {
    const { count, error } = await supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .is("read_at", null);

    if (!error) {
      setUnreadMessageCount(count || 0);
    }
  }

  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (application.student_name || "").toLowerCase().includes(searchText) ||
      (application.guardian_name || "").toLowerCase().includes(searchText) ||
      (application.application_reference || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "All" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = applications.filter(
    (application) => application.status === "Pending",
  ).length;

  const reviewCount = applications.filter(
    (application) => application.status === "Under Review",
  ).length;

  const acceptedCount = applications.filter(
    (application) => application.status === "Accepted",
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected",
  ).length;

  const recentApplications = applications.slice(0, 5);

  function renderApplicationTable(records) {
    return (
      <div className="sss-table-scroll">
        <table className="sss-table">
          <thead>
            <tr>
              <th>Application</th>
              <th>Student</th>
              <th>Class</th>
              <th>Category</th>
              <th>Date received</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {records.map((application) => (
              <tr
                key={application.id}
                className={!application.read_at ? "sss-application-unread" : ""}
              >
                <td className="sss-application-detail">
                  <div className="sss-application-reference">
                    {!application.read_at && (
                      <span className="sss-unread-dot"></span>
                    )}
                    <span className="sss-reference">
                      {application.application_reference}
                    </span>
                  </div>
                </td>

                <td>
                  <div className="sss-sender-name">
                    <strong>{application.student_name}</strong>
                  </div>
                  <small>{application.guardian_name}</small>
                </td>

                <td className="sss-application-detail">
                  {application.class_applying}
                </td>

                <td className="sss-application-detail">
                  {application.student_category}
                </td>

                <td className="sss-application-detail">
                  {new Date(application.created_at).toLocaleDateString()}
                </td>

                <td className="sss-application-detail">
                  <span
                    className={`sss-status sss-status-${application.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {application.status}
                  </span>
                </td>

                <td>
                  <div className="sss-application-actions">
                    <button
                      className={`sss-icon-button ${
                        application.read_at
                          ? "sss-application-read-action"
                          : "sss-application-unread-action"
                      }`}
                      title="View application"
                      onClick={() => openApplication(application)}
                    >
                      <ChevronRight size={18} />
                    </button>

                    {!application.read_at && (
                      <span className="sss-unread-dot"></span>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {records.length === 0 && (
              <tr>
                <td colSpan="7" className="sss-empty">
                  No applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="sss-loading">
        <div className="sss-loader"></div>
        <p>Loading admissions office...</p>
      </div>
    );
  }

  if (error && applications.length === 0) {
    return (
      <div className="sss-loading">
        <h2>Admissions Office</h2>
        <p className="error-message" role="alert">
          {error}
        </p>
        <button className="sss-primary-button" onClick={loadApplications}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="sss-office">
      <aside className="sss-sidebar">
        <div className="sss-brand">
          <img
            src={`${import.meta.env.BASE_URL}images/badge.webp`}
            alt="St Stephen's badge"
          />
          <div>
            <strong>ST. STEPHEN'S</strong>
            <span>SECONDARY SCHOOL</span>
          </div>
        </div>

        <div className="sss-sidebar-label">WORKSPACE</div>

        <nav className="sss-navigation">
          <button
            className={activeView === "overview" ? "active" : ""}
            onClick={() => {
              setActiveView("overview");
              setSelectedApplication(null);
            }}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </button>

          <button
            className={activeView === "applications" ? "active" : ""}
            onClick={() => {
              setActiveView("applications");
              setSelectedApplication(null);
            }}
          >
            <ClipboardList size={19} />
            <span>Applications</span>
            {unreadApplicationCount > 0 && (
              <span className="sss-nav-count">{unreadApplicationCount}</span>
            )}
          </button>

          <button
            className={activeView === "messages" ? "active" : ""}
            onClick={() => {
              setActiveView("messages");
              setSelectedApplication(null);
            }}
          >
            <Mail size={19} />
            <span>Contact Messages</span>

            {unreadMessageCount > 0 && (
              <span className="sss-nav-count">{unreadMessageCount}</span>
            )}
          </button>
        </nav>

        <div className="sss-sidebar-bottom">
          <div className="sss-school-card">
            <School size={20} />
            <div>
              <strong>Admissions Office</strong>
              <span>Staff workspace</span>
            </div>
          </div>

          <button className="sss-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="sss-main">
        <header className="sss-topbar">
          <div>
            <span className="sss-breadcrumb">St Stephen's</span>
            <span className="sss-breadcrumb-divider">/</span>
            <strong>
              {activeView === "overview"
                ? "Overview"
                : activeView === "applications"
                  ? "Applications"
                  : "Contact Messages"}
            </strong>
          </div>

          <div className="sss-user">
            <div className="sss-user-avatar">A</div>
            <div>
              <strong>Admissions Office</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <div className="sss-content">
          {error && (
            <div className="sss-alert" role="alert">
              {error}
            </div>
          )}

          {activeView === "overview" && (
            <>
              <div className="sss-page-heading">
                <div>
                  <span className="sss-overline">SCHOOL ADMINISTRATION</span>
                  <h1>Admissions Overview</h1>
                  <p>
                    Welcome to your admissions workspace. Here's what's
                    happening with student applications.
                  </p>
                </div>

                <button
                  className="sss-refresh-button"
                  onClick={loadApplications}
                >
                  <RefreshCw size={16} />
                  Refresh data
                </button>
              </div>

              <div className="sss-stat-grid">
                <div className="sss-stat-card">
                  <div className="sss-stat-top">
                    <span>Total Applications</span>
                    <div className="sss-stat-icon navy">
                      <Users size={20} />
                    </div>
                  </div>
                  <strong>{applications.length}</strong>
                  <small>All applications received</small>
                </div>

                <div className="sss-stat-card">
                  <div className="sss-stat-top">
                    <span>Pending Review</span>
                    <div className="sss-stat-icon amber">
                      <Clock3 size={20} />
                    </div>
                  </div>
                  <strong>{pendingCount}</strong>
                  <small>Awaiting assessment</small>
                </div>

                <div className="sss-stat-card">
                  <div className="sss-stat-top">
                    <span>Under Review</span>
                    <div className="sss-stat-icon blue">
                      <ClipboardList size={20} />
                    </div>
                  </div>
                  <strong>{reviewCount}</strong>
                  <small>Currently being assessed</small>
                </div>

                <div className="sss-stat-card">
                  <div className="sss-stat-top">
                    <span>Accepted</span>
                    <div className="sss-stat-icon green">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                  <strong>{acceptedCount}</strong>
                  <small>Successful applications</small>
                </div>
              </div>

              <div className="sss-overview-grid">
                <section className="sss-panel sss-recent-panel">
                  <div className="sss-panel-heading">
                    <div>
                      <h2>Recent Applications</h2>
                      <p>The latest student applications received.</p>
                    </div>

                    <button
                      className="sss-text-button"
                      onClick={() => setActiveView("applications")}
                    >
                      View all <ChevronRight size={16} />
                    </button>
                  </div>

                  {renderApplicationTable(recentApplications)}
                </section>

                <section className="sss-panel sss-summary-panel">
                  <div className="sss-panel-heading">
                    <div>
                      <h2>Application Summary</h2>
                      <p>Current application distribution.</p>
                    </div>
                  </div>

                  <div className="sss-summary-item">
                    <div>
                      <span className="sss-summary-dot pending"></span>
                      Pending
                    </div>
                    <strong>{pendingCount}</strong>
                  </div>

                  <div className="sss-summary-item">
                    <div>
                      <span className="sss-summary-dot review"></span>
                      Under Review
                    </div>
                    <strong>{reviewCount}</strong>
                  </div>

                  <div className="sss-summary-item">
                    <div>
                      <span className="sss-summary-dot accepted"></span>
                      Accepted
                    </div>
                    <strong>{acceptedCount}</strong>
                  </div>

                  <div className="sss-summary-item">
                    <div>
                      <span className="sss-summary-dot rejected"></span>
                      Rejected
                    </div>
                    <strong>{rejectedCount}</strong>
                  </div>

                  <div className="sss-summary-total">
                    <span>Total applications</span>
                    <strong>{applications.length}</strong>
                  </div>
                </section>
              </div>
            </>
          )}

          {activeView === "applications" && (
            <>
              <div className="sss-page-heading">
                <div>
                  <span className="sss-overline">ADMISSIONS RECORDS</span>
                  <h1>Student Applications</h1>
                  <p>
                    Review student records, assess applications and manage
                    admission decisions.
                  </p>
                </div>

                <button
                  className="sss-refresh-button"
                  onClick={loadApplications}
                >
                  <RefreshCw size={16} />
                  Refresh data
                </button>
              </div>

              <section className="sss-panel sss-applications-panel">
                <div className="sss-panel-heading">
                  <div>
                    <h2>All Applications</h2>
                    <p>
                      {filteredApplications.length} application(s) displayed
                    </p>
                  </div>
                </div>

                <div className="sss-filters">
                  <div className="sss-search">
                    <Search size={18} />
                    <input
                      type="search"
                      placeholder="Search student, guardian or reference..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All statuses</option>
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {renderApplicationTable(filteredApplications)}
              </section>
            </>
          )}

          {activeView === "messages" && (
            <ContactMessages onUnreadCountChange={setUnreadMessageCount} />
          )}

          {selectedApplication && (
            <div className="sss-detail-overlay">
              <section className="sss-detail-panel">
                <div className="sss-detail-heading">
                  <div>
                    <span className="sss-overline">STUDENT RECORD</span>
                    <h2>Application Details</h2>
                    <p>{selectedApplication.application_reference}</p>
                  </div>

                  <button
                    className="sss-close-button"
                    onClick={() => setSelectedApplication(null)}
                    aria-label="Close application details"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="sss-student-heading">
                  <div className="sss-student-avatar">
                    <GraduationCap size={25} />
                  </div>
                  <div>
                    <h3>{selectedApplication.student_name}</h3>
                    <span>{selectedApplication.class_applying}</span>
                  </div>
                </div>

                <div className="sss-detail-section">
                  <h3>Student Information</h3>

                  <div className="sss-detail-grid">
                    <div>
                      <span>Student's name</span>
                      <strong>{selectedApplication.student_name}</strong>
                    </div>
                    <div>
                      <span>Class applying for</span>
                      <strong>{selectedApplication.class_applying}</strong>
                    </div>
                    <div>
                      <span>Student category</span>
                      <strong>{selectedApplication.student_category}</strong>
                    </div>
                    <div>
                      <span>Previous school</span>
                      <strong>
                        {selectedApplication.previous_school || "Not provided"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="sss-detail-section">
                  <h3>Parent / Guardian Information</h3>

                  <div className="sss-detail-grid">
                    <div>
                      <span>Guardian's name</span>
                      <strong>{selectedApplication.guardian_name}</strong>
                    </div>
                    <div>
                      <span>Phone number</span>
                      <strong>{selectedApplication.phone}</strong>
                    </div>
                    <div>
                      <span>Email address</span>
                      <strong>
                        {selectedApplication.email || "Not provided"}
                      </strong>
                    </div>
                    <div>
                      <span>Date submitted</span>
                      <strong>
                        {new Date(
                          selectedApplication.created_at,
                        ).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="sss-detail-section">
                  <h3>Additional Information</h3>
                  <p className="sss-additional-info">
                    {selectedApplication.additional_information ||
                      "No additional information provided."}
                  </p>
                </div>

                <div className="sss-status-control">
                  <label htmlFor="sss-application-status">
                    Admission decision
                  </label>

                  <select
                    id="sss-application-status"
                    value={selectedApplication.status}
                    disabled={updatingId === selectedApplication.id}
                    onChange={(e) =>
                      updateStatus(selectedApplication.id, e.target.value)
                    }
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {updatingId === selectedApplication.id && (
                    <span>Saving changes...</span>
                  )}
                </div>
              </section>
            </div>
          )}

          <footer className="sss-footer">
            <span>ST. STEPHEN'S SECONDARY SCHOOL</span>
            <span>Admissions Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
