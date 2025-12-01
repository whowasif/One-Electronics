"use client"
import React, { useState } from 'react';
import Image from 'next/image';
import Pagination from '../ui/Pagination';
import ErrorMsg from '../common/error-msg';
import { useGetAllStaffQuery } from '@/redux/auth/authApi';
import StaffAction from './staff-action';
import usePagination from '@/hooks/use-pagination';
import profile_img from "@assets/img/users/user-4.jpg";
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

const StaffTables = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: staffData, isError, isLoading } = useGetAllStaffQuery();
  const paginationData = usePagination(staffData?.data || [], 5);
  const { currentItems, handlePageClick, pageCount } = paginationData;
  
  // DEBUG LOGS
  console.log('=== STAFF TABLE DEBUG ===');
  console.log('Current logged-in user:', user);
  console.log('Current user ID:', user?._id);
  console.log('Current user ID type:', typeof user?._id);
  console.log('Staff data:', staffData);
  console.log('Current items:', currentItems);
  console.log('========================');
  
  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }
  if (!isLoading && !isError && staffData?.data.length === 0) {
    content = <ErrorMsg msg="No Staff Found" />;
  }

  if (!isLoading && !isError && staffData?.status) {
    const allStaff = [...staffData?.data].reverse();



    content = (
      <>
        <div className="overflow-scroll 2xl:overflow-visible">
          <div className="w-[975px] 2xl:w-full">
            <table className="w-full text-base text-left text-gray-500 ">

              <thead>
                <tr className="border-b border-gray6 text-tiny">
                  <th scope="col" className="pr-8 py-3 text-tiny text-text2 uppercase font-semibold">
                    Name
                  </th>
                  <th scope="col" className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[170px]">
                    Email
                  </th>
                  <th scope="col" className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[150px] text-end">
                    Contact
                  </th>
                  <th scope="col" className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[150px] text-end">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3 text-tiny text-text2 uppercase font-semibold w-[150px] text-end">
                    Role
                  </th>
                  <th scope="col" className="px-9 py-3 text-tiny text-text2 uppercase  font-semibold w-[12%] text-end">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map(item => (
                  <tr key={item.id} className="bg-white border-b border-gray6 last:border-0 text-start mx-9">
                    <td className="pr-8 py-5 whitespace-nowrap">
                      <a href="#" className="flex items-center space-x-3">
                        <Image 
                          src={item.profile_pic || profile_img} 
                          alt="staff" 
                          width={40} 
                          height={40} 
                          className="rounded-full object-cover"
                          style={{ width: 40, height: 40 }}
                        />
                        <span className="font-medium text-heading text-hover-primary transition">{item.full_name}</span>
                      </a>
                    </td>
                    <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                      {item.email}
                    </td>
                    <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                      {item.phone || item.username}
                    </td>
                    <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                      {item.is_active ? "Active" : "Inactive"}
                    </td>
                    <td className="px-3 py-3 font-normal text-[#55585B] text-end">
                      {item.role}
                    </td>
                    <td className="px-9 py-3 text-end">
                      <div className="flex items-center justify-end space-x-2">
                        <StaffAction id={String(item.id)} currentUserId={user?._id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex justify-between items-center flex-wrap">
          <p className="mb-0 text-tiny">
            Showing 1-{currentItems.length} of {staffData?.data.length}
          </p>
          <div className="pagination py-3 flex justify-end items-center">
             <Pagination
                handlePageClick={handlePageClick}
                pageCount={pageCount}
              />
          </div>
        </div>
      </>
    )
  }
  return (
    <div className="relative overflow-x-auto bg-white px-8 py-4 rounded-md">
      {content}
    </div>
  );
};

export default StaffTables;