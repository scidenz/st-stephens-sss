import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Search, RefreshCw, Mail, X } from "lucide-react";

export default function ContactMessages({ onUnreadCountChange }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [error, setError] = useState("");

  async function loadMessages() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setMessages(data || []);

      const unreadCount = (data || []).filter(
        (message) => !message.read_at,
      ).length;

      onUnreadCountChange?.(unreadCount);
    }

    setLoading(false);
  }

  async function openMessage(message) {
    setSelectedMessage(message);

    if (message.read_at) return;

    const { error } = await supabase
      .from("contact_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("id", message.id);

    if (error) {
      setError(error.message);
      return;
    }

    const readAt = new Date().toISOString();

    setMessages((previous) =>
      previous.map((item) =>
        item.id === message.id ? { ...item, read_at: readAt } : item,
      ),
    );

    onUnreadCountChange?.(
      messages.filter((item) => !item.read_at && item.id !== message.id).length,
    );

    setSelectedMessage({ ...message, read_at: readAt });
  }

  useEffect(() => {
    loadMessages();
  }, []);

  const filteredMessages = messages.filter((message) =>
    [message.full_name, message.email, message.topic, message.message]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  function formatDate(date) {
    return new Date(date).toLocaleString();
  }

  return (
    <div className="sss-messages-view">
      <div className="sss-page-heading">
        <div>
          <p className="sss-overline">INBOX</p>
          <h1>Contact Messages</h1>
          <p>View enquiries and messages sent through the school website.</p>
        </div>

        <button className="sss-refresh-button" onClick={loadMessages}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="sss-panel">
        <div className="sss-panel-heading">
          <div>
            <h2>Website Enquiries</h2>
            <p>{messages.length} messages received</p>
          </div>
          <Mail size={21} />
        </div>

        <div className="sss-filters">
          <div className="sss-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="sss-error">{error}</p>}

        {loading ? (
          <p>Loading messages...</p>
        ) : filteredMessages.length === 0 ? (
          <p>No contact messages found.</p>
        ) : (
          <div className="sss-table-wrapper">
            <table className="sss-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Topic</th>
                  <th>Date received</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filteredMessages.map((message) => (
                  <tr
                    key={message.id}
                    className={message.read_at ? "" : "sss-unread-message"}
                  >
                    <td>
                      <div className="sss-sender-name">
                        {!message.read_at && (
                          <span className="sss-unread-dot"></span>
                        )}
                        <strong>{message.full_name}</strong>
                      </div>
                      <small>{message.email}</small>
                    </td>
                    <td>{message.topic || "General enquiry"}</td>
                    <td>{formatDate(message.created_at)}</td>
                    <td>
                      <button
                        className={`sss-text-button ${
                          message.read_at
                            ? "sss-message-read"
                            : "sss-message-unread"
                        }`}
                        onClick={() => openMessage(message)}
                      >
                        View message
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedMessage && (
        <div
          className="sss-detail-overlay"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="sss-detail-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sss-detail-heading">
              <div>
                <p className="sss-overline">CONTACT ENQUIRY</p>
                <h2>Message Details</h2>
              </div>

              <button
                className="sss-icon-button"
                onClick={() => setSelectedMessage(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="sss-detail-section">
              <p>
                <strong>Sender</strong>
              </p>
              <p>{selectedMessage.full_name}</p>
            </div>

            <div className="sss-detail-section">
              <p>
                <strong>Email address</strong>
              </p>
              <p>{selectedMessage.email}</p>
            </div>

            <div className="sss-detail-section">
              <p>
                <strong>Topic</strong>
              </p>
              <p>{selectedMessage.topic || "General enquiry"}</p>
            </div>

            <div className="sss-detail-section">
              <p>
                <strong>Date received</strong>
              </p>
              <p>{formatDate(selectedMessage.created_at)}</p>
            </div>

            <div className="sss-detail-section">
              <p>
                <strong>Message</strong>
              </p>
              <p className="sss-message-body">{selectedMessage.message}</p>
            </div>

            <a
              className="sss-primary-button"
              href={`mailto:${selectedMessage.email}`}
            >
              Reply by email
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
