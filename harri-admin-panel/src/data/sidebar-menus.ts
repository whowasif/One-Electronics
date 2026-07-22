import { ISidebarMenus } from "./../types/menu-types";
import {
  Dashboard,
  Categories,
  Coupons,
  Orders,
  Pages,
  Products,
  Profile,
  Reviews,
  Setting,
  Leaf,
  StuffUser,
  Customers,
  Camera,
  Received,
} from "@/svg";

const sidebar_menu: Array<ISidebarMenus> = [
  {
    id: 1,
    icon: Dashboard,
    link: "/dashboard",
    title: "Dashboard",
  },
  {
    id: 2,
    icon: Products,
    link: "/product-list",
    title: "Products",
    subMenus: [
      { title: "Product List", link: "/product-list" },
      { title: "Product Grid", link: "/product-grid" },
      { title: "Add Product", link: "/add-product" }
    ],
  },
  {
    id: 3,
    icon: Categories,
    link: "/category",
    title: "Category",
  },
  {
    id: 4,
    icon: Orders,
    link: "/orders",
    title: "Orders",
  },
  {
    id: 8,
    icon: Pages,
    link: "/media",
    title: "Media",
  },
  {
    id: 9,
    icon: Pages,
    link: "/application-post",
    title: "Job Posts",
  },
  {
    id: 10,
    icon: Pages,
    link: "/applications",
    title: "Applications",
  },
  {
    id: 11,
    icon: Pages,
    link: "/contacts",
    title: "Contact",
  },
  {
    id: 14,
    icon: Pages,
    link: "/blog",
    title: "Blog",
  },
  {
    id: 16,
    icon: Received,
    link: "/messages",
    title: "Message From User",
  },
  {
    id: 20,
    icon: Pages,
    link: "/business-inquiries",
    title: "Business Inquiries",
  },
  {
    id: 21,
    icon: Pages,
    link: "/dealer-applications",
    title: "Dealer Applications",
  },
  {
    id: 17,
    icon: Profile,
    link: "/profile",
    title: "Profile",
  },
  {
    id: 18,
    icon: Setting,
    link: "https://oneelectronics.com.bd",
    title: "Online store",
  },
  {
    id: 19,
    icon: StuffUser,
    link: "/our-staff",
    title: "Our Staff",
  },
];

export default sidebar_menu;
