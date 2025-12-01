import React, { useMemo, useState } from "react";
import Image from "next/image";
import dayjs from "dayjs";
// internal
import OrderActions from "./order-actions";
import { Search } from "@/svg";
import ErrorMsg from "../common/error-msg";
import Pagination from "../ui/Pagination";
import OrderStatusChange from "./status-change";
import {useBulkDeleteOrdersMutation, useBulkUpdateStatusMutation, useGetAllOrdersQuery} from "@/redux/order/orderApi";
import { notifySuccess, notifyError } from "@/utils/toast";
import usePagination from "@/hooks/use-pagination";


const OrderTable = () => {
  const [searchVal,setSearchVal] = useState<string>("");
  const [statusFilter,setStatusFilter] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc'|'desc'>('desc');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const { data: orders, isError, isLoading } = useGetAllOrdersQuery(
    { status: statusFilter, search: searchVal, startDate, endDate, sortBy, sortOrder },
    { pollingInterval: 10000 }
  );

  const [bulkStatus, { isLoading: bulkStatusLoading }] = useBulkUpdateStatusMutation();
  const [bulkDelete, { isLoading: bulkDeleteLoading }] = useBulkDeleteOrdersMutation();

  const paginationData = usePagination(orders?.data || [], 10);
  const { currentItems, handlePageClick, pageCount } = paginationData;

  const allSelected = useMemo(() => {
    const ids = (currentItems || []).map(i => i._id);
    if (ids.length === 0) return false;
    return ids.every(id => selected[id]);
  }, [currentItems, selected]);

  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }
  if (!isLoading && !isError && orders?.data.length === 0) {
    content = <ErrorMsg msg="No Orders Found" />;
  }

  if (!isLoading && !isError && orders?.success) {
    let orderItems = orders.data;

    // Client-side fallback filters (in addition to backend)
    if(searchVal){
      const s = searchVal.toLowerCase();
      orderItems = orderItems.filter(v => v.invoice.toString().includes(searchVal) ||
        v.name?.toLowerCase().includes(s) || v.email?.toLowerCase().includes(s));
    }
    if(statusFilter){
      orderItems = orderItems.filter(v => v.status.toLowerCase() === statusFilter.toLowerCase())
    }
    if(startDate){
      const sd = new Date(startDate).getTime();
      orderItems = orderItems.filter(v => v.createdAt ? new Date(v.createdAt).getTime() >= sd : true);
    }
    if(endDate){
      const ed = new Date(endDate).getTime();
      orderItems = orderItems.filter(v => v.createdAt ? new Date(v.createdAt).getTime() <= ed : true);
    }

    content = (
      <>
        <table className="w-[1700px] 2xl:w-full text-base text-left text-gray-500">
          <thead className="bg-white">
            <tr className="border-b border-gray6 text-tiny">
              <th className="px-3 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const next: Record<string, boolean> = {};
                    (currentItems || []).forEach(i => { next[i._id] = checked; });
                    setSelected(next);
                  }}
                  checked={allSelected}
                />
              </th>
              <th
                scope="col"
                className="pr-8 py-3 text-tiny text-text2 uppercase font-semibold w-[170px]"
                onClick={() => { setSortBy('id'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              >
                INVOICE NO
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-tiny text-text2 uppercase font-semibold"
                onClick={() => { setSortBy('name'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              >
                Customer
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[170px] text-end"
              >
                QTY
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[170px] text-end"
                onClick={() => { setSortBy('total'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              >
                Total
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[170px] text-end"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[170px] text-end"
                onClick={() => { setSortBy('created_at'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              >
                Date
              </th>
              <th
                scope="col"
                className="px-9 py-3 text-tiny text-text2 uppercase  font-semibold w-[14%] text-end"
              >
                Action
              </th>
              <th
                scope="col"
                className="px-9 py-3 text-tiny text-text2 uppercase  font-semibold w-[4%] text-end"
              >
                Invoice
              </th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
              <React.Fragment key={item._id}>
                <tr
                  className="bg-white border-b border-gray6 last:border-0 text-start mx-9"
                >
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={!!selected[item._id]}
                      onChange={(e) => setSelected({ ...selected, [item._id]: e.target.checked })}
                    />
                  </td>
                  <td className="px-3 py-3 font-normal text-[#55585B]">
                    <button className="mr-2" onClick={()=> setExpanded({...expanded, [item._id]: !expanded[item._id]})}> {expanded[item._id] ? '▾' : '▸'} </button>
                    #{item.invoice}
                  </td>
                  <td className="pr-8 py-5 whitespace-nowrap">
                    <a
                      href="#"
                      className="flex items-center space-x-5 text-hover-primary text-heading"
                    >
                      <span className="font-medium">{item?.user?.name || item.name}</span>
                    </a>
                  </td>

                  <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                    {item.cart.reduce(
                      (acc, curr) => acc + curr.orderQuantity,
                      0
                    )}
                  </td>
                  <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                    ৳{item.cart
                      .reduce((acc, curr) => acc + curr.price * curr.orderQuantity, 0)
                      .toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-end">
                    <span
                      className={`text-[11px] ${
                        item.status === "pending"
                          ? "text-warning bg-warning/10"
                          : item.status === "delivered"
                          ? "text-success bg-success/10"
                          : item.status === "processing"
                          ? "text-indigo-500 bg-indigo-100"
                          : item.status === "cancel"
                          ? "text-danger bg-danger/10"
                          : ""
                      } px-3 py-1 rounded-md leading-none font-medium text-end`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                    {dayjs(item.createdAt).format("MMM D, YYYY")}
                  </td>

                  <td className="px-9 py-3 text-end">
                    <div className="flex items-center justify-end space-x-2">
                      <OrderStatusChange id={item._id}/>
                    </div>
                  </td>
                  {/* order actions */}
                  <OrderActions id={item._id} />
                  {/* order actions */}
                </tr>
                {expanded[item._id] && (
                  <tr className="bg-gray-50">
                    <td colSpan={9} className="px-6 py-4">
                      <div className="overflow-x-auto">
                        <table className="min-w-[600px] w-full text-sm">
                          <thead>
                            <tr className="text-left text-gray-600">
                              <th className="py-2">Product</th>
                              <th className="py-2 text-center">Qty</th>
                              <th className="py-2 text-right">Unit Price</th>
                              <th className="py-2 text-right">Line Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {item.cart.map((p) => (
                              <tr key={p._id} className="border-t border-gray-200">
                                <td className="py-2">{p.title}</td>
                                <td className="py-2 text-center">{p.orderQuantity}</td>
                                <td className="py-2 text-right">৳{p.price.toFixed(2)}</td>
                                <td className="py-2 text-right">৳{(p.price * p.orderQuantity).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>

        {/* pagination start */}
        <div className="flex justify-between items-center flex-wrap">
          <p className="mb-0 text-tiny">
             Showing 1- {currentItems.length} of {orders?.data.length}
          </p>
          <div className="pagination py-3 flex justify-end items-center sm:mx-8">
            <Pagination
              handlePageClick={handlePageClick}
              pageCount={pageCount}
            />
          </div>
        </div>
        {/* pagination end */}
      </>
    );
  }

  // handle change input 
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
  };
  // handle change input 
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const selectedIds = useMemo(() => Object.entries(selected).filter(([_, v]) => v).map(([k]) => k), [selected]);

  const handleBulkStatus = async (s: string) => {
    if(selectedIds.length === 0) return;
    try {
      const res = await bulkStatus({ ids: selectedIds, status: s });
      if ('data' in res) notifySuccess('Status updated');
      setSelected({});
    } catch (e) {
      notifyError('Failed to update status');
    }
  };
  const handleBulkDelete = async () => {
    if(selectedIds.length === 0) return;
    try {
      const res = await bulkDelete({ ids: selectedIds });
      if ('data' in res) notifySuccess('Orders deleted');
      setSelected({});
    } catch (e) {
      notifyError('Failed to delete orders');
    }
  };
  return (
    <>
      <div className="tp-search-box flex items-center justify-between px-8 py-8 flex-wrap">
        <div className="search-input relative">
          <input
            className="input h-[44px] w-full pl-14"
            type="text"
            placeholder="Search by invoice no"
            onChange={handleSearchChange}
          />
          <button className="absolute top-1/2 left-5 translate-y-[-50%] hover:text-theme">
            <Search />
          </button>
        </div>
        <div className="flex justify-end space-x-6 items-center">
          <div className="flex items-center space-x-2">
            <input type="date" className="input h-[44px]" onChange={(e)=>setStartDate(e.target.value)} />
            <span className="text-sm">to</span>
            <input type="date" className="input h-[44px]" onChange={(e)=>setEndDate(e.target.value)} />
          </div>
          <div className="search-select mr-3 flex items-center space-x-3 ">
            <span className="text-tiny inline-block leading-none -translate-y-[2px]">
              Status :{" "}
            </span>
            <select onChange={handleSelectChange}>
              <option value="">Status</option>
              <option value="delivered">Delivered</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="cancel">Cancel</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button disabled={selectedIds.length===0 || bulkStatusLoading} onClick={()=>handleBulkStatus('processing')} className="tp-btn px-3 py-2">Mark Processing</button>
            <button disabled={selectedIds.length===0 || bulkStatusLoading} onClick={()=>handleBulkStatus('delivered')} className="tp-btn px-3 py-2">Mark Delivered</button>
            <button disabled={selectedIds.length===0 || bulkDeleteLoading} onClick={handleBulkDelete} className="tp-btn px-3 py-2 bg-red-500 text-white">Delete</button>
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto mx-8">{content}</div>
    </>
  );
};

export default OrderTable;
