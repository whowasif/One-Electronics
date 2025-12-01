import Wrapper from "@/layout/wrapper";
import Breadcrumb from "../components/breadcrumb/breadcrumb";
import AddProductModern from "../components/products/add-product/add-product-modern";

const AddProduct = () => {
  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100">
        {/* breadcrumb start */}
        <Breadcrumb title="Add Product" subtitle="Add Product" />
        {/* breadcrumb end */}

        {/* add a product start */}
        <div className="grid grid-cols-12">
          <div className="col-span-12 2xl:col-span-10">
            <AddProductModern />
          </div>
        </div>
        {/* add a product end */}
      </div>
    </Wrapper>
  );
};

export default AddProduct;
