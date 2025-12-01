"use client";
import { useMemo, useState } from "react";
import { useGetMessagesQuery, useUpdateMessageMutation, useDeleteMessageMutation } from "@/redux/message/messageApi";
import dayjs from "dayjs";

interface Message {
  id: number;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ApiResponse {
  success: boolean;
  data: Message[];
}

export default function MessagesManagement() {
  const { data: response, isLoading, error } = useGetMessagesQuery({});
  const [updateMessage] = useUpdateMessageMutation();
  const [deleteMessage] = useDeleteMessageMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const pageSize = 10;

  const messages = (response as ApiResponse)?.data || [];

  // Search filter
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return messages;
    return messages.filter(
      (m) =>
        m.name?.toLowerCase().includes(term) ||
        m.email?.toLowerCase().includes(term) ||
        m.subject?.toLowerCase().includes(term) ||
        m.message?.toLowerCase().includes(term)
    );
  }, [messages, search]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageData = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Toggle status
  const handleToggleStatus = async (message: Message) => {
    const newStatus = message.status === "read" ? "unread" : "read";
    try {
      await updateMessage({ id: message.id, data: { status: newStatus } }).unwrap();
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Failed to update status");
    }
  };

  // Delete message
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      await deleteMessage(id).unwrap();
    } catch (err) {
      console.error("Failed to delete message:", err);
      alert("Failed to delete message");
    }
  };

  // View message details
  const handleView = (message: Message) => {
    setSelectedMessage(message);
    // Auto-mark as read when viewing
    if (message.status === "unread") {
      updateMessage({ id: message.id, data: { status: "read" } });
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const header = ["ID", "Name", "Email", "Subject", "Message", "Status", "Created"];
    const rows = filtered.map((r) => [
      r.id,
      JSON.stringify(r.name || ""),
      JSON.stringify(r.email || ""),
      JSON.stringify(r.subject || ""),
      JSON.stringify(r.message || ""),
      r.status || "",
      r.created_at || "",
    ].join(","));
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `messages-export-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="body-content px-8 py-8 bg-slate-100 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Messages</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage user messages from the contact form
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search name, email, subject, or message..."
            className="px-3 py-2 rounded-md border border-gray-300 bg-white w-80 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Loading/Error States */}
      {isLoading && (
        <div className="bg-white p-6 rounded-md shadow-sm text-center">
          <p className="text-gray-500">Loading messages...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-md">
          <p className="text-red-600 text-sm">
            Error loading messages. Please check the console for details.
          </p>
        </div>
      )}

      {/* Messages Table */}
      {!isLoading && !error && (
        <div className="bg-white shadow-sm rounded-md border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Subject</th>
                  <th className="px-4 py-3 text-left">Message Preview</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Created</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((msg) => (
                  <tr
                    key={msg.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium text-gray-700">
                      {msg.id}
                    </td>
                    <td className="px-4 py-3">{msg.name || "-"}</td>
                    <td className="px-4 py-3">
                      {msg.email ? (
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {msg.email}
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3">{msg.subject || "-"}</td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="truncate" title={msg.message}>
                        {msg.message?.substring(0, 60)}
                        {msg.message?.length > 60 && "..."}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                          msg.status === "read"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {msg.status === "read" ? "Read" : "Unread"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {msg.created_at
                        ? dayjs(msg.created_at).format("MMM D, YYYY HH:mm")
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleView(msg)}
                          className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                          title="View full message"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleToggleStatus(msg)}
                          className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                          title={msg.status === "read" ? "Mark as unread" : "Mark as read"}
                        >
                          {msg.status === "read" ? "Unread" : "Read"}
                        </button>
                        <button
                          onClick={() => handleDelete(msg.id)}
                          className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                          title="Delete message"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pageData.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      No messages found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t border-gray-200 text-sm">
            <span className="text-gray-600">
              Page {page} of {totalPages} • {filtered.length} message(s)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded border bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded border bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Detail Modal */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Message Details
              </h2>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Name
                  </span>
                  <p className="text-sm font-medium text-gray-800">
                    {selectedMessage.name || "-"}
                  </p>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Email
                  </span>
                  {selectedMessage.email ? (
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedMessage.email}
                    </a>
                  ) : (
                    <p className="text-sm text-gray-800">-</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Subject
                </span>
                <p className="text-sm text-gray-800">
                  {selectedMessage.subject || "-"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Status
                  </span>
                  <span
                    className={`inline-block px-3 py-1 text-xs font-semibold rounded ${
                      selectedMessage.status === "read"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {selectedMessage.status === "read" ? "Read" : "Unread"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Created
                  </span>
                  <p className="text-sm text-gray-800">
                    {selectedMessage.created_at
                      ? dayjs(selectedMessage.created_at).format(
                          "MMMM D, YYYY [at] h:mm A"
                        )
                      : "-"}
                  </p>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Message
                </span>
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 max-h-64 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                    {selectedMessage.message}
                  </pre>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t px-6 py-4 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    handleToggleStatus(selectedMessage);
                    setSelectedMessage({
                      ...selectedMessage,
                      status: selectedMessage.status === "read" ? "unread" : "read",
                    });
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm font-medium"
                >
                  Mark as {selectedMessage.status === "read" ? "Unread" : "Read"}
                </button>
                <button
                  onClick={() => {
                    handleDelete(selectedMessage.id);
                    setSelectedMessage(null);
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
