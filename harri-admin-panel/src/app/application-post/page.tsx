import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import ApplicationPostManagement from "../components/applicationPost/ApplicationPostManagement";
import AdminGuard from "@/components/AdminGuard";

const ApplicationPostPage = () => {
  return (
    <AdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
          <Breadcrumb title="Job Posts" subtitle="Manage Application Posts" />
          <ApplicationPostManagement />
        </div>
      </Wrapper>
    </AdminGuard>
  );
};

export default ApplicationPostPage;