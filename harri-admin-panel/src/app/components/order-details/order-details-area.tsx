"use client";
import dayjs from "dayjs";
import React,{useRef} from "react";
import ErrorMsg from "../common/error-msg";
import { useGetSingleOrderQuery } from "@/redux/order/orderApi";
import { Invoice } from "@/svg";
import { notifyError } from "@/utils/toast";

function printDomNode(node: HTMLElement | null, title: string) {
  if (!node) return;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map((el) => (el as HTMLElement).outerHTML)
    .join("\n");

  doc.open();
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8" /><title>${title}</title>${styles}</head><body></body></html>`
  );
  doc.close();

  doc.body.appendChild(node.cloneNode(true));
  iframe.contentWindow?.focus();
  iframe.contentWindow?.print();

  window.setTimeout(() => {
    try {
      document.body.removeChild(iframe);
    } catch {
      // ignore
    }
  }, 500);
}

const OrderDetailsArea = ({ id }: { id: string }) => {
  const { data: orderData, isLoading, isError } = useGetSingleOrderQuery(id);
  const printRef = useRef<HTMLDivElement | null>(null);

  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }

  if (!isLoading && !isError && orderData) {
    const TABLE_HEAD = [
      "SL",
      "Product Name",
      "	Quantity",
      "Item Price",
      "Amount",
    ];
    const total = orderData.cart.reduce(
      (acc, curr) => acc + curr.price * curr.orderQuantity,
      0
    );
    const grand_total = (total + orderData.shippingCost - (orderData.discount ?? 0)) as number;
    content = (
      <>
        <div className="container grid px-6 mx-auto">
          <h1 className="my-6 text-lg font-bold text-gray-700 dark:text-gray-300">
            Invoice
          </h1>
          <div ref={printRef} className="bg-white mb-4 p-6 lg:p-8 rounded-xl shadow-sm overflow-hidden">
            <div className=" mb-7">
              <div className="flex lg:flex-row md:flex-row flex-col lg:items-center justify-between pb-4 border-b border-slate-200">
                <h1 className="font-bold font-heading text-xl uppercase">
                  Invoice
                  <p className="text-base mt-1 text-gray-500">
                    Status
                    <span className="pl-2 font-medium text-base capitalize">
                      {" "}
                      <span className="font-heading">
                        <span className="inline-flex px-2 text-base font-medium leading-5 rounded-full">
                          {orderData.status}
                        </span>
                      </span>
                    </span>
                  </p>
                </h1>
                <div className="lg:text-right text-left">
                  <h2 className="lg:flex lg:justify-end text-lg font-semibold mt-4 lg:mt-0 lg:ml-0 md:mt-0">
                    {/* <img
                      src="/static/media/logo-dark.acf69e90.svg"
                      alt="dashtar"
                      width="110"
                    /> */}
                  </h2>
                  <p className="text-base text-gray-500 dark:text-gray-400 mt-2">
                    Dhaka, Bangladesh
                  </p>
                </div>
              </div>
              <div className="flex lg:flex-row md:flex-row flex-col justify-between pt-4">
                <div className="mb-3 md:mb-0 lg:mb-0 flex flex-col">
                  <span className="font-bold text-base uppercase block">
                    DATE
                  </span>
                  <span className="text-base block">
                    <span>
                      {dayjs(orderData.createdAt).format("MMMM D, YYYY")}
                    </span>
                  </span>
                </div>
                <div className="mb-3 md:mb-0 lg:mb-0 flex flex-col">
                  <span className="font-bold text-base uppercase block">
                    INVOICE NO
                  </span>
                  <span className="text-base block">#{orderData.invoice}</span>
                </div>
                <div className="flex flex-col lg:text-right text-left">
                  <span className="font-bold text-base uppercase block">
                    INVOICE TO
                  </span>
                  <span className="text-base text-gray-500 block">
                    {orderData?.user?.name} <br />
                    <span className="ml-2">{orderData.contact}</span>
                    <br />
                    {orderData.address}
                    <br />
                    {orderData.city}
                  </span>
                </div>
              </div>
            </div>
            <div className="mb-12">
              <div className="relative rounded-b-md bg-white">
                <div className="w-full overflow-x-auto">
                  <table className="w-full text-base text-left text-gray-500 whitespace-no-wrap">
                    <thead className="bg-white">
                      <tr className="border-b border-gray6 text-tiny">
                        <td className="pl-3 py-3 text-tiny text-textBody uppercase font-semibold">SR.</td>
                        <td className="pr-8 py-3 text-tiny text-textBody uppercase font-semibold">Product Title</td>
                        <td className="pr-8 py-3 text-tiny text-textBody uppercase font-semibold text-center">QUANTITY</td>
                        <td className="pr-3 py-3 text-tiny text-textBody uppercase font-semibold text-center">ITEM PRICE</td>
                        <td className="pr-3 py-3 text-tiny text-textBody uppercase font-semibold text-right">AMOUNT</td>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y text-base ">
                      {orderData.cart.map((item, i) => (
                        <tr key={item._id} className="">
                          <td className="bg-white border-b border-gray6 px-3 py-3 text-start">
                            {i + 1}
                          </td>
                          <td className="bg-white border-b border-gray6 px-3 pl-0 py-3 text-start">
                            {item.title}
                          </td>
                          <td className="bg-white border-b border-gray6 px-3 py-3 font-bold text-center">
                            {item.orderQuantity}
                          </td>
                          <td className="bg-white border-b border-gray6 px-3 py-3 font-bold text-center">
                            ${item.price.toFixed(2)}
                          </td>
                          <td className="bg-white border-b border-gray6 px-3 py-3 text-right font-bold">
                            ${(item.price * item.orderQuantity).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="border border-slate-200 rounded-xl p-8 py-6">
              <div className="flex lg:flex-row md:flex-row flex-col justify-between">
                <div className="mb-3 md:mb-0 lg:mb-0  flex flex-col sm:flex-wrap">
                  <span className="mb-1 font-bold text-base uppercase block">
                    PAYMENT METHOD
                  </span>
                  <span className="text-base font-semibold block">
                    {orderData.paymentMethod}
                  </span>
                </div>
                <div className="mb-3 md:mb-0 lg:mb-0  flex flex-col sm:flex-wrap">
                  <span className="mb-1 font-bold text-base uppercase block">
                    SHIPPING COST
                  </span>
                  <span className="text-base font-semibold font-heading block">
                    ${orderData.shippingCost}
                  </span>
                </div>
                <div className="mb-3 md:mb-0 lg:mb-0  flex flex-col sm:flex-wrap">
                  <span className="mb-1 font-bold font-heading text-base uppercase block">
                    DISCOUNT
                  </span>
                  <span className="text-base text-gray-500 font-semibold font-heading block">
                    ${orderData?.discount}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-wrap">
                  <span className="mb-1 font-bold text-base uppercase block">
                    TOTAL AMOUNT
                  </span>
                  <span className="text-xl font-bold block">
                    ${grand_total.toFixed(2)}
                  </span>
                </div>
              </div>
              {orderData.orderNote && (
                <div className="mt-6">
                  <span className="mb-1 font-bold text-base uppercase block">
                    Customer Notes
                  </span>
                  <p className="text-base text-gray-700 whitespace-pre-line">
                    {orderData.orderNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  const handlePrintReceipt = async () => {
    try {
      printDomNode(printRef.current, "Receipt");
    } catch (err) {
      console.log("order by user id error", err);
      notifyError("Failed to print");
    }
    // console.log('id', id);
  };

  return <div className="">{content}</div>;
};

export default OrderDetailsArea;
