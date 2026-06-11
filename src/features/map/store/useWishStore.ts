import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Restaurant } from './useMapStore';

interface WishState {
  wishList: Restaurant[];
  addWish: (restaurant: Restaurant) => void;
  removeWish: (id: string) => void;
  isWished: (id: string) => boolean;
}

export const useWishStore = create<WishState>()(
  persist(
    (set, get) => ({
      wishList: [],
      addWish: (restaurant) => set((state) => ({ wishList: [...state.wishList, restaurant] })),
      removeWish: (id) => set((state) => ({ wishList: state.wishList.filter((r) => r.id !== id) })),
      isWished: (id) => get().wishList.some((r) => r.id === id),
    }),
    {
      name: 'bobtong-wish', // localStorage 키
    },
  ),
);
