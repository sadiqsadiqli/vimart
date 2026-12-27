import { create } from "zustand";

export type AddedItem = { name: string; label: string; image: string | null; inCart: number };

type CartUi = {
  /** Header-dəki say. null: hələ serverin verdiyi dəyər istifadə olunur */
  count: number | null;
  added: AddedItem | null;
  setCount: (count: number | null) => void;
  showAdded: (item: AddedItem) => void;
  hideAdded: () => void;
};

/** Yalnız interfeys vəziyyəti. Səbətin özü bazadadır, qiymət və stok brauzerə etibar edilmir. */
export const useCartUi = create<CartUi>((set) => ({
  count: null,
  added: null,
  setCount: (count) => set({ count }),
  showAdded: (added) => set({ added }),
  hideAdded: () => set({ added: null }),
}));
