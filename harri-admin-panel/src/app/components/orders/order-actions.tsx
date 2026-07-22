import Link from "next/link";
import React, { useState, useRef } from "react";
import { useGetSingleOrderQuery } from "@/redux/order/orderApi";
import { Invoice, View } from "@/svg";
import { notifyError } from "@/utils/toast";
import InvoicePrint from "./invoice-print";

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

const OrderActions = ({ id,cls }: { id: string,cls?:string }) => {
  const [showInvoice, setShowInvoice] = useState<boolean>(false);
  const [showView, setShowView] = useState<boolean>(false);
  const printRefTwo = useRef<HTMLDivElement | null>(null);
  const { data: orderData, isLoading, isError } = useGetSingleOrderQuery(id);

  const handlePrintReceipt = async () => {
    try {
      printDomNode(printRefTwo.current, "Receipt");
    } catch (err) {
      console.log("order by user id error", err);
      notifyError("Failed to print");
    }
    // console.log('id', id);
  };

  return (
    <>
      <td style={{ display: "none" }}>
        {orderData && (
          <div ref={printRefTwo}>
            <InvoicePrint orderData={orderData} />
          </div>
        )}
      </td>

      <td className={`${cls?cls:'px-9 py-3 text-end'}`}>
        <div className="flex items-center justify-end space-x-2">
          <div className="relative">
            <button
              onMouseEnter={() => setShowInvoice(true)}
              onMouseLeave={() => setShowInvoice(false)}
              onClick={handlePrintReceipt}
              className="w-auto px-3 h-10 leading-10 text-tiny bg-gray text-black rounded-md hover:bg-theme hover:text-white"
            >
              <Invoice />
            </button>
            <div
              className={`${
                showInvoice ? "flex" : "hidden"
              } flex-col items-center z-50 absolute left-1/2 -translate-x-1/2 bottom-full mb-1`}
            >
              <span className="relative z-10 p-2 text-tiny leading-none font-medium text-white whitespace-no-wrap w-max bg-slate-800 rounded py-1 px-2 inline-block">
                Print
              </span>
              <div className="w-3 h-3 -mt-2 rotate-45 bg-black"></div>
            </div>
          </div>
          <div className="relative">
            <Link
              onMouseEnter={() => setShowView(true)}
              onMouseLeave={() => setShowView(false)}
              href={`/orders/${id}`}
              className="inline-block w-auto px-3 h-10 leading-10 text-tiny bg-gray text-black rounded-md hover:bg-theme hover:text-white"
            >
              <View />
            </Link>
            <div
              className={`${
                showView ? "flex" : "hidden"
              } flex-col items-center z-50 absolute left-1/2 -translate-x-1/2 bottom-full mb-1`}
            >
              <span className="relative z-10 p-2 text-tiny leading-none font-medium text-white whitespace-no-wrap w-max bg-slate-800 rounded py-1 px-2 inline-block">
                View
              </span>
              <div className="w-3 h-3 -mt-2 rotate-45 bg-black"></div>
            </div>
          </div>
        </div>
      </td>
    </>
  );
};

export default OrderActions;
