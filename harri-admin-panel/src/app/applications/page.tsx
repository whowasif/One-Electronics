import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import ApplicationsManagement from "../components/applications/ApplicationsManagement";
import AdminGuard from "@/components/AdminGuard";

const ApplicationsPage = () => {
  return (
    <AdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
          <Breadcrumb title="Applications" subtitle="View Submitted Applications" />
          <ApplicationsManagement />
        </div>
      </Wrapper>
    </AdminGuard>
  );
};

export default ApplicationsPage;