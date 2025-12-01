import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import MediaManagement from "../components/media/MediaManagement";
import AdminGuard from "@/components/AdminGuard";

const MediaPage = () => {
  return (
    <AdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
          <Breadcrumb title="Media" subtitle="Manage Media Items" />
          <MediaManagement />
        </div>
      </Wrapper>
    </AdminGuard>
  );
};

export default MediaPage;