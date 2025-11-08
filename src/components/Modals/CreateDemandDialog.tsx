/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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

import { useGetItems } from "@/hooks/useItems";
import { Item } from "@/services/itemsApi";
import {
  createDemandSchema,
  CreateDemandFormData,
  DemandItemFormData,
} from "@/schemas/demandSchema";
import { formatDateToLocal, parseDateFromLocal } from "@/lib/utils";
import { useCreateDemand } from "@/hooks/useDemand";
import { toast } from "sonner";

interface CreateDemandDialogProps {
  children: React.ReactNode;
}

type DemandItemWithUniqueId = DemandItemFormData & { uniqueId: number };

export function CreateDemandDialog({ children }: CreateDemandDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [totalPlan, setTotalPlan] = useState<string>("");
  const [itemCounter, setItemCounter] = useState(0);

  const { data: items = [], isLoading: itemsLoading } = useGetItems();

  const { mutate: createDemand } = useCreateDemand();

  const {
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<CreateDemandFormData>({
    resolver: zodResolver(createDemandSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      items: [],
    },
  });

  const demandItems = watch("items");

  const handleAddItem = () => {
    if (!selectedItemId || !totalPlan) return;

    const selectedItem = items.find(
      (item) => item.id === parseInt(selectedItemId)
    );
    if (!selectedItem) return;

    const newItem: DemandItemFormData & { uniqueId: number } = {
      uniqueId: itemCounter,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      total_plan: parseFloat(totalPlan),
    };

    setValue("items", [...demandItems, newItem]);
    setItemCounter(itemCounter + 1);

    setSelectedItemId("");
    setTotalPlan("");
  };

  const handleRemoveItem = (uniqueId: number) => {
    const updatedItems = (demandItems as DemandItemWithUniqueId[]).filter(
      (item) => item.uniqueId !== uniqueId
    );
    setValue("items", updatedItems);
  };

  const handleFormSubmit = (data: CreateDemandFormData) => {
    const cleanedData = {
      ...data,
      items: (data.items as DemandItemWithUniqueId[]).map(
        ({ itemId, itemName, total_plan }) => ({
          itemId,
          itemName,
          total_plan,
        })
      ),
    };

    createDemand(cleanedData, {
      onSuccess: () => {
        toast.success("Demanda criada com sucesso");
        setOpen(false);
        reset();
        setSelectedItemId("");
        setTotalPlan("");
        setItemCounter(0);
      },
      onError: () => {
        toast.error("Erro ao criar demanda");
      },
    });
  };

  const handleClose = () => {
    setOpen(false);
    reset();
    setSelectedItemId("");
    setTotalPlan("");
    setItemCounter(0);
  };

  useEffect(() => {
    if (!open) {
      reset();
      setSelectedItemId("");
      setTotalPlan("");
      setItemCounter(0);
    }
  }, [open, reset]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Nova Demanda</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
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
                  value={totalPlan}
                  onChange={(e) => setTotalPlan(e.target.value)}
                  placeholder="0"
                  className="appearance-none"
                />
              </div>

              <div className="col-span-2">
                <Button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!selectedItemId || !totalPlan}
                  className="w-full"
                >
                  <PlusIcon className="w-4 h-4" />
                  Adicionar
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Itens Adicionados</h3>

            {demandItems.length > 0 ? (
              <div className="bg-white overflow-hidden rounded-xs shadow-md border">
                <Table>
                  <TableHeader className="bg-neutral-300 uppercase">
                    <TableRow className="text-center">
                      <TableHead className="text-center">SKU</TableHead>
                      <TableHead className="text-center">Descrição</TableHead>
                      <TableHead className="text-center">
                        Total Plan (TONS)
                      </TableHead>
                      <TableHead className="text-center">Remover</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(demandItems as DemandItemWithUniqueId[]).map((item) => (
                      <TableRow key={item.uniqueId} className="text-center">
                        <TableCell>{item.itemId}</TableCell>
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell>{item.total_plan}</TableCell>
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
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum item adicionado ainda
              </div>
            )}

            {errors.items && (
              <p className="text-red-500 text-sm">{errors.items.message}</p>
            )}
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <Button type="button" variant="destructive" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="confirm">
              Criar Demanda
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
