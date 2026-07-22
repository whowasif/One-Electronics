
export interface IAdminRegisterAdd {
  name: string;
  email: string;
  password: string;
}

export interface IAdminLoginAdd {
  email: string,
  password: string,
  captcha_token?: string,
}

export interface IAdminLoginRes {
  _id: string;
  token: string;
  name: string;
  image?: string;
  email: string;
  phone?: string;
  role?: string;
}

// Admin RegisterRes
export interface IAdminRegisterRes {
  token: string;
  _id: string;
  name: string;
  email: string;
  role: string;
  joiningData: string;
}

export interface IAdminUpdate {
  name?: string;
  image?: string;
  email?: string;
  phone?: string;
  role?: string;
  joiningData?: string;
}

export interface IAdminUpdateRes {
  token: string;
  _id: string;
  name: string;
  image: string;
  email: string;
  phone: string;
  role: string;
}

export interface IAddStuff {
  username: string;
  full_name: string;
  email: string;
  password?: string;
  role?: string;
  phone?: string;
  is_active?: boolean;
  image?: string; // Cloudinary URL
}
// single stuff
export interface IStuff {
  id:number;
  username: string;
  full_name: string;
  email: string;
  phone?: string;
  profile_pic?: string;
  role: "superadmin" | "admin" | "moderate";
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}
// IAdminGetRes
export interface IAdminGetRes {
  status: boolean;
  message: string;
  data: IStuff[]
}
