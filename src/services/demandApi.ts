import {
  CreateDemandFormData,
  DemandItemFormData,
} from "@/schemas/demandSchema";
import { api } from "./api";

export interface Demand {
  id: number;
  startDate: string;
  endDate: string;
  status: "planning" | "in_progress" | "completed";
  demandItems: DemandItem[];
}

export interface DemandItem {
  id: number;
  item: Item;
  total_plan: number;
  total_prod: number;
}

export interface Item {
  id: number;
  name: string;
}

export type CreateDemand = Omit<CreateDemandFormData, "items"> & {
  items: Array<Omit<DemandItemFormData, "itemName">>;
};

export type UpdateDemand = Partial<CreateDemand>;

export async function getDemands() {
  const response = await api.get<Demand[]>("/demands");
  return response.data;
}

export async function createDemand(data: CreateDemand) {
  const response = await api.post<Demand>("/demands", data);
  return response.data;
}

export async function updateDemand(id: number, data: UpdateDemand) {
  const response = await api.put<Demand>(`/demands/${id}`, data);
  return response.data;
}

export async function deleteDemand(id: number) {
  const response = await api.delete<Demand>(`/demands/${id}`);
  return response.data;
}
