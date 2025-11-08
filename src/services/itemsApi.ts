import { api } from "./api";

export interface Item {
  id: number;
  name: string;
}

export async function getItems() {
  const response = await api.get<Item[]>("/items");
  return response.data;
}
