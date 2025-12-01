import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import CategoryManagement from "../components/category/category-management";

const CategoryPage = () => {
  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100">
        {/* breadcrumb start */}
        <Breadcrumb title="Categories" subtitle="Manage Product Categories" />
        {/* breadcrumb end */}

        {/*category management area start */}
        <CategoryManagement />
        {/*category management area end */}
      </div>
    </Wrapper>
  );
};

export default CategoryPage;
