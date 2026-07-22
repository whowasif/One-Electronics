"use client"
import React,{useEffect} from 'react';
import ReactSelect from "react-select";
import type { SingleValue } from "react-select";

// prop type 
type IPropType = {
  handleChange: (value: string | number | undefined) => void;
  default_value?:string;
  setRole?:React.Dispatch<React.SetStateAction<string>>;
  disabled?: boolean;
}

type RoleOption = { value: string | number; label: string };
const AdminRole = ({handleChange,default_value,setRole,disabled}:IPropType) => {
  useEffect(() => {
    if(default_value && setRole){
      setRole(default_value)
    }
  },[default_value, setRole])
  return (
    <ReactSelect
    onChange={(value: SingleValue<RoleOption>) => handleChange(value?.value)}
    isDisabled={disabled}
    defaultValue={
      default_value
        ? {
            label: default_value,
            value: default_value,
          }
        : {
            label: "Select..",
            value: 0,
          }
    }
    options={[
      { value: "admin", label: "admin" },
      { value: "superadmin", label: "superadmin" },
      { value: "moderate", label: "moderate" },
    ]}
  />
  );
};

export default AdminRole;