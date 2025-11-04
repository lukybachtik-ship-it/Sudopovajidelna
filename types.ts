export interface MenuItem {
  name: string;
  description?: string;
  price?: number;
}

export interface DayMenu {
  soups: MenuItem[];
  main_courses: MenuItem[];
  notes?: string;
}

export interface WeeklyMenuEntry {
  day_name: string;
  menu: DayMenu;
}

export interface MenuData {
  canteen_name: string;
  week_id: string; // YYYY-WW
  fetched_at: string; // ISO 8601
  source_hash: string;
  packaging_fee_czk: number;
  weekly_menu: WeeklyMenuEntry[];
}

export enum LoadingState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
  WAITING_FOR_NEW_MENU,
}