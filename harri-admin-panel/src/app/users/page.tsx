"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface UserRec {
  id: number;
  name?: string;
  email?: string;
  created_at?: string;
}

export default function UsersPage() {
  const [data, setData] = useState<UserRec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<UserRec[]>("/users")
      .then(setData)
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Registered Customers</h1>
      <p className="text-sm text-gray-500 mt-1">Manage records from the `users` table.</p>
      {loading && <p className="mt-4 text-sm">Loading...</p>}
      {error && <p className="mt-4 text-sm text-red-600">Error: {error}</p>}
      {!loading && !error && (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm border">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 border">ID</th>
                <th className="px-3 py-2 border">Name</th>
                <th className="px-3 py-2 border">Email</th>
                <th className="px-3 py-2 border">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.id} className="odd:bg-white even:bg-gray-50">
                  <td className="px-3 py-2 border">{row.id}</td>
                  <td className="px-3 py-2 border">{row.name || '-'}</td>
                  <td className="px-3 py-2 border">{row.email || '-'}</td>
                  <td className="px-3 py-2 border">{row.created_at?.substring(0,10) || '-'}</td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-gray-500">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
