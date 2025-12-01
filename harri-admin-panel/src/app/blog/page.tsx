import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import BlogManagement from "../components/blog/BlogManagement";
import AdminGuard from "@/components/AdminGuard";

const BlogPage = () => {
  return (
    <AdminGuard>
      <Wrapper>
        <div className="body-content px-8 py-8 bg-slate-100">
          <Breadcrumb title="Blogs" subtitle="Manage Blog Posts" />
          <BlogManagement />
        </div>
      </Wrapper>
    </AdminGuard>
  );
};

export default BlogPage;
