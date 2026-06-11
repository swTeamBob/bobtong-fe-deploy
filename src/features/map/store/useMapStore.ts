import { create } from 'zustand';
import type { RouteInfo } from '@/features/map/hooks/useDirections';

export interface Restaurant {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address?: string;
  businessHours?: string;
}

interface Location {
  lat: number;
  lng: number;
}

interface MapState {
  center: { lat: number; lng: number };
  myLocation: { lat: number; lng: number } | null;
  restaurants: Restaurant[];
  selectedRestaurant: Restaurant | null;
  route: Location[] | null;
  level: number;
  routeInfo: RouteInfo | null;
  showWish: boolean;

  setCenter: (lat: number, lng: number) => void;
  setMyLocation: (lat: number, lng: number) => void;
  setRestaurants: (restaurants: Restaurant[]) => void;
  setSelectedRestaurant: (restaurant: Restaurant | null) => void;
  setRoute: (route: Location[] | null) => void;
  setLevel: (level: number) => void;
  setRouteInfo: (info: RouteInfo | null) => void;
  setShowWish: (show: boolean) => void;
}

export const useMapStore = create<MapState>((set) => ({
  center: { lat: 35.1643, lng: 128.104 },
  myLocation: null,
  restaurants: [],
  selectedRestaurant: null,
  route: null,
  level: 4,
  routeInfo: null,
  showWish: false,

  setCenter: (lat, lng) => set({ center: { lat, lng } }),
  setMyLocation: (lat, lng) => set({ myLocation: { lat, lng } }),
  setRestaurants: (restaurants) => set({ restaurants }),
  setSelectedRestaurant: (restaurant) => set({ selectedRestaurant: restaurant }),
  setRoute: (route) => set({ route }),
  setLevel: (level) => set({ level }),
  setRouteInfo: (info) => set({ routeInfo: info }),
  setShowWish: (show) => set({ showWish: show }),
}));
