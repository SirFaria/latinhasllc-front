import {
  CreateDemand,
  createDemand,
  deleteDemand,
  getDemands,
  UpdateDemand,
  updateDemand,
} from "@/services/demandApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetDemands() {
  return useQuery({
    queryKey: ["demands"],
    queryFn: () => getDemands(),
  });
}

export function useCreateDemand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDemand) => createDemand(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demands"] });
    },
    onError: (error) => {
      console.error(error);
    },
  });
}

export function useUpdateDemand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDemand }) =>
      updateDemand(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demands"] });
    },
    onError: (error) => {
      console.error(error);
    },
  });
}

export function useDeleteDemand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteDemand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demands"] });
    },
    onError: (error) => {
      console.error(error);
    },
  });
}
