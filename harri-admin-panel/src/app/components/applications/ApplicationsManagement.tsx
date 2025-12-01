"use client";
import { useState, useMemo } from "react";
import { useGetApplicationsQuery, useDeleteApplicationMutation } from "@/redux/applications/applicationsApi";
import { notifyError, notifySuccess } from "@/utils/toast";

const ApplicationsManagement = () => {
  const { data, isLoading } = useGetApplicationsQuery();
  const applications = (data?.data || data?.applications || []) as any[];
  const [search, setSearch] = useState("");
  const [deleteApplication] = useDeleteApplicationMutation();

  // Debug logging
  console.log('🔍 DEBUG - Raw API response:', data);
  console.log('🔍 DEBUG - Applications array:', applications);
  if (applications.length > 0) {
    console.log('🔍 DEBUG - First application CV field:', applications[0].cv);
    console.log('🔍 DEBUG - First application full object:', applications[0]);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return applications;
    return applications.filter((a) =>
      [a.name, a.email, a.phone, a.position].some((v) =>
        (v || "").toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [applications, search]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete application?")) return;
    try {
      await deleteApplication(id).unwrap();
      notifySuccess("Deleted");
    } catch (e: any) {
      notifyError(e?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Applications</h2>
          <p className="text-sm text-gray-600">View submitted applications</p>
        </div>
      </div>
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name/email/position"
          className="input w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
        />
      </div>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No applications</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">CV</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">{a.id}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900 max-w-xs truncate" title={a.name}>{a.name}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{a.email}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{a.phone}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">{a.position}</td>
                    <td className="px-4 py-2 text-sm">
                      {a.cv ? (
                        <div className="flex flex-col gap-1">
                          <a
                            href={a.cv}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1"
                            onClick={(e) => {
                              console.log('🔍 DEBUG - CV link clicked');
                              console.log('🔍 DEBUG - Application ID:', a.id);
                              console.log('🔍 DEBUG - CV URL:', a.cv);
                              console.log('🔍 DEBUG - CV URL type:', typeof a.cv);
                              console.log('🔍 DEBUG - CV URL starts with http:', a.cv?.startsWith('http'));
                              console.log('🔍 DEBUG - Full application object:', a);
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View CV
                          </a>
                          <span className="text-xs text-gray-400 font-mono truncate max-w-xs" title={a.cv}>
                            {a.cv}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400">No CV</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleDelete(a.id)} className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-md">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsManagement;