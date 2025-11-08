import { getItems } from "@/services/itemsApi";
import { useQuery } from "@tanstack/react-query";

export function useGetItems() {
  return useQuery({
    queryKey: ["items"],
    queryFn: () => getItems(),
  });
}
