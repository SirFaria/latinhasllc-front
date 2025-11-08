import { z } from "zod";

export const demandItemSchema = z
  .object({
    itemId: z.number().min(1, "Item é obrigatório"),
    itemName: z.string().min(1, "Nome do item é obrigatório"),
    total_plan: z
      .number("O campo total planejado não pode ser vazio")
      .min(0.01, "Total planejado deve ser maior que 0"),
    total_prod: z
      .number()
      .min(0, "Total produzido deve ser maior ou igual a 0")
      .optional(),
  })
  .refine(
    (data) => {
      // If total_prod exists, it should not be higher than total_plan
      if (data.total_prod !== undefined && data.total_prod > data.total_plan) {
        return false;
      }
      return true;
    },
    {
      message: "Total produzido não pode ser maior que o total planejado",
      path: ["total_prod"],
    }
  );

export const createDemandSchema = z.object({
  startDate: z.string().min(1, "Data inicial é obrigatória"),
  endDate: z.string().min(1, "Data final é obrigatória"),
  items: z
    .array(demandItemSchema)
    .min(1, "Pelo menos um item deve ser adicionado"),
});

export type CreateDemandFormData = z.infer<typeof createDemandSchema>;
export type DemandItemFormData = z.infer<typeof demandItemSchema>;
