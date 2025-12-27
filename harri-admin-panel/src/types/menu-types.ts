import type { ReactElement } from "react";

export interface ISidebarMenus {
  id: number;
  icon: () => ReactElement;
  link: string;
  title: string;
  subMenus?: {
    title: string;
    link: string;
  }[]
}