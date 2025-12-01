import React from "react";

type ErrorType = {
  msg?: string;
  className?: string;
};

const ErrorMsg = ({ msg, className }: ErrorType) => {
  if (!msg) return null;
  return <div className={className || "text-red-500 text-xs mt-1"}>{msg}</div>;
};

export default ErrorMsg;
