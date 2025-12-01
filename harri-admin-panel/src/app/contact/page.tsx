import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import ContactManagement from "../components/contacts/ContactManagement";
import AdminGuard from "@/components/AdminGuard";

export default function ContactPage() {
  return (
    <AdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
          <Breadcrumb title="Contact" subtitle="Manage site contact info & messages" />
          <ContactManagement />
        </div>
      </Wrapper>
    </AdminGuard>
  );
}
