"use client";
import AdminGuard from "@/components/AdminGuard";
import Wrapper from "@/layout/wrapper";
import Breadcrumb from "@/app/components/breadcrumb/breadcrumb";
import MessagesManagement from "../components/messages/MessagesManagement";

export default function MessagesPage() {
  return (
    <AdminGuard>
      <Wrapper>
        <Breadcrumb title="Messages" subtitle="Manage user messages" />
        <MessagesManagement />
      </Wrapper>
    </AdminGuard>
  );
}
