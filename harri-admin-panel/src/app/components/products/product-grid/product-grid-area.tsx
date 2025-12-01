"use client";
import React, { useEffect, useState } from "react";
import { useGetAllProductsQuery } from "@/redux/product/productApi";
import ErrorMsg from "../../common/error-msg";
import ProductGridItem from "./product-grid-item";
import { Search } from "@/svg";
import Link from "next/link";

const ProductGridArea = () => {
  const { data: products, isError, isLoading } = useGetAllProductsQuery();
  const [searchValue, setSearchValue] = useState<string>("");
  const [selectValue, setSelectValue] = useState<string>("");

  // search field
  const handleSearchProduct = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  // handle select input
  const handleSelectField = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectValue(e.target.value);
  };

  // decide what to render
  let content = null;

  if (isLoading) {
    content = <h2>Loading....</h2>;
  }
  if (!isLoading && isError) {
    content = <ErrorMsg msg="There was an error" />;
  }
  if (!isLoading && isError && products?.data.length === 0) {
    content = <ErrorMsg msg="No Products Found" />;
  }

  if (!isLoading && !isError && products?.success) {
    // Use all products without pagination
    let productItems = [...products.data].reverse();

    // search field
    if (searchValue) {
      productItems = productItems.filter((p) =>
        p.title.toLowerCase().includes(searchValue.toLowerCase())
      );
    }


    content = (
      <>
        {/* Diagnostic block */}
        {products?.diagnostic && (
          <div className="mx-8 mb-4 p-3 rounded bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <p className="mb-1 font-semibold">Diagnostic Summary:</p>
            <p className="mb-0">Duration: {products.diagnostic.duration_ms} ms | Count: {products.diagnostic.product_count} | Anomalies: {products.diagnostic.anomaly_count}</p>
          </div>
        )}
        <div className="relative mx-8 mb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 ">
            {productItems.map((prd) => (
              <ProductGridItem key={prd._id} product={prd} />
            ))}
          </div>
        </div>

        {/* bottom  */}
        <div className="flex justify-between items-center flex-wrap mx-8">
          <p className="mb-0 text-tiny">Showing {productItems.length} products</p>
        </div>
      </>
    );
  }
  return (
    <div className="bg-white rounded-t-md rounded-b-md shadow-xs py-4">
      {/* Front-end console diagnostics */}
      <DiagnosticsLogger products={products} isLoading={isLoading} isError={isError} />
      <div className="tp-search-box flex items-center justify-between px-8 py-8 flex-wrap">
        <div className="search-input relative">
          <input
            onChange={handleSearchProduct}
            className="input h-[44px] w-full pl-14"
            type="text"
            placeholder="Search by product name"
          />
          <button className="absolute top-1/2 left-5 translate-y-[-50%] hover:text-theme">
            <Search />
          </button>
        </div>
        <div className="flex sm:justify-end sm:space-x-6 flex-wrap">
          <div className="product-add-btn flex ">
            <Link href="/add-product" className="tp-btn">
              Add Product
            </Link>
          </div>
        </div>
      </div>
      {content}
    </div>
  );
};

interface DiagnosticsProps {
  products: any;
  isLoading: boolean;
  isError: boolean;
}

const DiagnosticsLogger: React.FC<DiagnosticsProps> = ({ products, isLoading, isError }) => {
  useEffect(() => {
    console.group('ProductGrid Diagnostics');
    console.log('Loading:', isLoading, 'Error:', isError);
    if (products) {
      console.log('Raw response keys:', Object.keys(products));
      console.log('Diagnostic summary:', products.diagnostic);
      console.log('Total products length (data):', products.data?.length);
      if (Array.isArray(products.data)) {
        const missingImage = products.data.filter((p: any) => !p.image);
        const missingTitle = products.data.filter((p: any) => !p.title);
        console.log('Products missing image:', missingImage.map((p: any) => p._id));
        console.log('Products missing title:', missingTitle.map((p: any) => p._id));
        console.log('Sample first product object:', products.data[0]);
      }
    }
    console.groupEnd();
  }, [products, isLoading, isError]);
  return null;
};

export default ProductGridArea;
