"use client";
import React, { useEffect, useState } from "react";
import Wrapper from "@/layout/wrapper";
import SuperAdminGuard from "@/components/SuperAdminGuard";
import { useGetAllStaffQuery, useAddStaffMutation, useUpdateStaffMutation, useDeleteStaffMutation } from "@/redux/auth/authApi";
import { IAddStuff, IStuff } from "@/types/admin-type";

const OurStaffPage = () => {
  const { data: staffData, isLoading, isError, refetch } = useGetAllStaffQuery(undefined);
  const [addStaff, { isLoading: adding }] = useAddStaffMutation();
  const [updateStaff, { isLoading: updating }] = useUpdateStaffMutation();
  const [deleteStaff, { isLoading: deleting }] = useDeleteStaffMutation();

  const [form, setForm] = useState<Partial<IAddStuff>>({
    username: "",
    full_name: "",
    email: "",
    phone: "",
    password: "",
    role: "admin",
    is_active: true,
  });
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "is_active") {
      setForm(prev => ({ ...prev, is_active: value === "true" }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const resetForm = () => {
    setForm({ username: "", full_name: "", email: "", phone: "", password: "", role: "admin", is_active: true });
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        const payload: Partial<IAddStuff> = { ...form };
        if (!payload.password) delete (payload as any).password;
        await updateStaff({ id: editId, data: payload }).unwrap();
      } else {
        await addStaff(form as IAddStuff).unwrap();
      }
      resetForm();
      refetch();
    } catch (err) {
      console.error("Staff submit failed", err);
      alert("Operation failed");
    }
  };

  const startEdit = (item: IStuff) => {
    setEditId(String(item.id));
    setForm({
      username: item.username,
      full_name: item.full_name,
      email: item.email,
      phone: item.phone ?? "",
      password: "",
      role: item.role,
      is_active: !!item.is_active,
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteStaff(id).unwrap();
      if (editId === id) resetForm();
      refetch();
    } catch (err) {
      console.error("Delete failed", err);
      alert("Delete failed");
    }
  };

  return (
    <SuperAdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
        <h2 className="text-2xl font-semibold mb-4">Manage Admin Users</h2>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-4">
            <form onSubmit={handleSubmit} className="bg-white px-6 py-6 rounded-md space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Username</label>
                <input name="username" value={form.username || ""} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input name="full_name" value={form.full_name || ""} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" name="email" value={form.email || ""} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input name="phone" value={form.phone || ""} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password {editId ? "(leave blank to keep)" : ""}</label>
                <input type="password" name="password" value={form.password || ""} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3" required={!editId} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select name="role" value={form.role || "admin"} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3">
                  <option value="admin">admin</option>
                  <option value="superadmin">superadmin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Active</label>
                <select name="is_active" value={String(form.is_active ?? true)} onChange={handleChange} className="input w-full h-[40px] border border-gray6 rounded-md px-3">
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="tp-btn px-6 py-2" disabled={adding || updating}>{editId ? "Update" : "Add"} Staff</button>
                {editId && (
                  <button type="button" className="tp-btn px-6 py-2 bg-gray-200" onClick={resetForm}>Cancel</button>
                )}
              </div>
            </form>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <div className="bg-white px-6 py-6 rounded-md">
              {isLoading && <p>Loading...</p>}
              {isError && <p className="text-red-500">Failed to load staff</p>}
              {!isLoading && !isError && staffData?.data?.length === 0 && <p>No staff found</p>}
              {!isLoading && !isError && staffData?.data && (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2">ID</th>
                      <th className="py-2">Name</th>
                      <th className="py-2">Email</th>
                      <th className="py-2">Phone</th>
                      <th className="py-2">Role</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffData.data.map((item: IStuff) => (
                      <tr key={item.id} className="border-b last:border-0">
                        <td className="py-2">{item.id}</td>
                        <td className="py-2">{item.full_name}</td>
                        <td className="py-2">{item.email}</td>
                        <td className="py-2">{item.phone || "-"}</td>
                        <td className="py-2">{item.role}</td>
                        <td className="py-2">{item.is_active ? "Active" : "Inactive"}</td>
                        <td className="py-2 text-right">
                          <div className="flex gap-2 justify-end">
                            <button type="button" className="tp-btn px-4 py-1" onClick={() => startEdit(item)} disabled={updating}>Edit</button>
                            <button type="button" className="tp-btn px-4 py-1 bg-red-500 text-white" onClick={() => handleDelete(String(item.id))} disabled={deleting}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
        </div>
      </Wrapper>
    </SuperAdminGuard>
  );
};

export default OurStaffPage;
