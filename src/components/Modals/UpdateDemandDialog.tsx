/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PlusIcon, Trash2Icon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  createDemandSchema,
  CreateDemandFormData,
  DemandItemFormData,
} from "@/schemas/demandSchema";
import { formatDateToLocal, parseDateFromLocal } from "@/lib/utils";
import { useUpdateDemand } from "@/hooks/useDemand";
import { useGetItems } from "@/hooks/useItems";
import { Demand, Item } from "@/services/demandApi";

interface UpdateDemandDialogProps {
  children: React.ReactNode;
  demand: Demand;
}

type DemandItemWithUniqueId = DemandItemFormData & { uniqueId: number };

export function UpdateDemandDialog({
  children,
  demand,
}: UpdateDemandDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [newItemTotalPlan, setNewItemTotalPlan] = useState("");
  const [itemCounter, setItemCounter] = useState(0);

  const { mutate: updateDemand } = useUpdateDemand();
  const { data: items = [], isLoading: itemsLoading } = useGetItems();

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm<CreateDemandFormData>({
    resolver: zodResolver(createDemandSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      items: [],
    },
  });

  const formItems = watch("items");

  useEffect(() => {
    if (open && demand) {
      const startDate = demand.startDate.split("T")[0];
      const endDate = demand.endDate.split("T")[0];

      const transformedItems = demand.demandItems.map((demandItem, index) => ({
        uniqueId: index,
        itemId: demandItem.item.id,
        itemName: demandItem.item.name,
        total_plan: demandItem.total_plan,
        total_prod: demandItem.total_prod || 0,
      }));

      setValue("startDate", startDate);
      setValue("endDate", endDate);
      setValue("items", transformedItems);
      setItemCounter(transformedItems.length);
    }
  }, [open, demand, setValue]);

  useEffect(() => {
    if (!open) {
      reset();
      setSelectedItemId("");
      setNewItemTotalPlan("");
      setItemCounter(0);
    }
  }, [open, reset]);

  const handleRemoveItem = (uniqueId: number) => {
    const updatedItems = (formItems as DemandItemWithUniqueId[]).filter(
      (item) => item.uniqueId !== uniqueId
    );
    setValue("items", updatedItems);
  };

  const handleAddItem = () => {
    if (!selectedItemId || !newItemTotalPlan) return;

    const selectedItem = items.find(
      (item) => item.id === parseInt(selectedItemId)
    );
    if (!selectedItem) return;

    const itemToAdd: DemandItemWithUniqueId = {
      uniqueId: itemCounter,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      total_plan: parseFloat(newItemTotalPlan),
      total_prod: 0,
    };

    setValue("items", [...formItems, itemToAdd]);
    setItemCounter(itemCounter + 1);

    setSelectedItemId("");
    setNewItemTotalPlan("");
  };

  const onSubmit = (data: CreateDemandFormData) => {
    updateDemand(
      {
        id: demand.id,
        data: {
          startDate: data.startDate,
          endDate: data.endDate,
          items: (data.items as DemandItemWithUniqueId[]).map((item) => ({
            itemId: item.itemId,
            total_plan: item.total_plan,
            total_prod: item.total_prod || 0,
          })),
        },
      },
      {
        onSuccess: () => {
          toast.success("Demanda atualizada com sucesso");
          setOpen(false);
        },
        onError: () => {
          toast.error("Erro ao atualizar demanda");
        },
      }
    );
  };

  const handleDialogClose = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      reset();
      setSelectedItemId("");
      setNewItemTotalPlan("");
      setItemCounter(0);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Demanda</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Data Inicial
              </label>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={parseDateFromLocal(field.value)}
                    onChange={(date) => {
                      field.onChange(date ? formatDateToLocal(date) : "");
                    }}
                    placeholder="Selecione a data inicial"
                  />
                )}
              />
              {errors.startDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.startDate.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Data Final
              </label>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={parseDateFromLocal(field.value)}
                    onChange={(date) => {
                      field.onChange(date ? formatDateToLocal(date) : "");
                    }}
                    placeholder="Selecione a data final"
                  />
                )}
              />
              {errors.endDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Adicionar Itens</h3>

            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-6">
                <label className="block text-sm font-medium mb-2">Item</label>
                <Select
                  value={selectedItemId}
                  onValueChange={setSelectedItemId}
                  disabled={itemsLoading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um item" />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map((item: Item) => (
                      <SelectItem key={item.id} value={item.id.toString()}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-4">
                <label className="block text-sm font-medium mb-2">
                  Total Plan (TONS)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={newItemTotalPlan}
                  onChange={(e) => setNewItemTotalPlan(e.target.value)}
                  placeholder="0"
                  className="appearance-none"
                />
              </div>

              <div className="col-span-2">
                <Button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!selectedItemId || !newItemTotalPlan}
                  className="w-full"
                >
                  <PlusIcon className="w-4 h-4" />
                  Adicionar
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Itens da Demanda</h3>

            {formItems.length > 0 ? (
              <div className="bg-white overflow-hidden rounded-xs shadow-md border">
                <Table>
                  <TableHeader className="bg-neutral-300 uppercase">
                    <TableRow className="text-center">
                      <TableHead className="text-center">SKU</TableHead>
                      <TableHead className="text-center">Descrição</TableHead>
                      <TableHead className="text-center">
                        Total Plan (TONS)
                      </TableHead>
                      <TableHead className="text-center">
                        Total Prod (TONS)
                      </TableHead>
                      <TableHead className="text-center">Remover</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(formItems as DemandItemWithUniqueId[]).map(
                      (item, idx) => (
                        <TableRow key={item.uniqueId} className="text-center">
                          <TableCell>{item.itemId}</TableCell>
                          <TableCell>{item.itemName}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              value={item.total_plan || ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                setValue(
                                  `items.${idx}.total_plan`,
                                  value === "" ? 0 : parseFloat(value) || 0
                                );
                              }}
                              className="w-24 mx-auto appearance-none"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              value={item.total_prod || ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                setValue(
                                  `items.${idx}.total_prod`,
                                  value === "" ? 0 : parseFloat(value) || 0
                                );
                              }}
                              className="w-24 mx-auto appearance-none"
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.uniqueId)}
                            >
                              <Trash2Icon className="w-4 h-4 text-red-600" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum item encontrado
              </div>
            )}

            {errors.items && typeof errors.items.message === "string" && (
              <p className="text-red-500 text-sm">{errors.items.message}</p>
            )}

            {errors.items && Array.isArray(errors.items) && (
              <div className="text-red-500 text-sm">
                {errors.items.map(
                  (itemError, index) =>
                    itemError && (
                      <div key={index} className="mt-1">
                        Item {index + 1}:{" "}
                        {itemError.total_plan?.message ||
                          itemError.total_prod?.message}
                      </div>
                    )
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="destructive"
              onClick={() => handleDialogClose(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="confirm">
              Atualizar Demanda
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
