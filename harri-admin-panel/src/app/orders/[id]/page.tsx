import Wrapper from "@/layout/wrapper";
import OrderDetailsArea from "@/app/components/order-details/order-details-area";

export async function generateStaticParams() {
  // Static export can't generate pages at runtime. Prebuild a safe range.
  return Array.from({ length: 50 }, (_, i) => ({ id: String(i + 1) }));
}

const OrderInvoicePage = ({ params }: { params: { id: string } }) => {
  return (
    <Wrapper>
      <div className="body-content px-8 py-8 bg-slate-100">
        {/* breadcrumb start */}
        {/* <Breadcrumb title="Order Details" subtitle="Order Details" /> */}
        {/* breadcrumb end */}

        {/* order details area */}
        <OrderDetailsArea id={params.id} />
        {/* order details area */}
      </div>
    </Wrapper>
  );
};

export default OrderInvoicePage;
