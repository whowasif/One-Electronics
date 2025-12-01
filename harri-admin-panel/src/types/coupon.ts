export interface ICoupon {
  id: string;
  coupon_name: string;
  coupon_type?: string;
  amount: number;
  expire_date: string | null;
  coupon_code: string;
  terms?: string | null;
  active: boolean;
  minimum_amount: number;
}

export interface IAddCoupon {
  coupon_name: string;
  amount: number;
  expire_date: string; // YYYY-MM-DD
  coupon_code: string;
  terms?: string;
  active?: boolean;
  minimum_amount: number;
}