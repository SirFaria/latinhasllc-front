"use client";

import { Button } from "@/components/ui/button";
import { cn, formatDateRange } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Demand, DemandItem } from "@/services/demandApi";
import { ConfirmDialog } from "@/components/Modals/ConfirmDialog";
import { UpdateDemandDialog } from "@/components/Modals/UpdateDemandDialog";
import { useDeleteDemand } from "@/hooks/useDemand";
import { toast } from "sonner";

const statusData = {
  planning: {
    color: "bg-red-200",
    label: "Planejamento",
  },
  in_progress: { color: "bg-blue-200", label: "Em andamento" },
  completed: { color: "bg-green-200", label: "Concluído" },
};

function calculateTotalPlan(demandItems: DemandItem[]): number {
  return demandItems.reduce((total, item) => total + item.total_plan, 0);
}
function calculateTotalProd(demandItems: DemandItem[]): number {
  return demandItems.reduce((total, item) => total + item.total_prod, 0);
}

function ActionsCell({ demand }: { demand: Demand }) {
  const { mutate: deleteDemand } = useDeleteDemand();

  const handleDelete = () => {
    deleteDemand(demand.id, {
      onSuccess: () => {
        toast.success("Demanda excluída com sucesso");
      },
      onError: () => {
        toast.error("Erro ao excluir demanda");
      },
    });
  };

  if (demand.status === "completed") {
    return <div>-</div>;
  }

  return (
    <>
      <ConfirmDialog
        title="Excluir Demanda"
        message="Tem certeza que deseja excluir esta demanda? Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      >
        <Button variant="ghost" size="sm">
          <Trash2Icon className="w-6 h-6 text-red-600" />
        </Button>
      </ConfirmDialog>
      <UpdateDemandDialog demand={demand}>
        <Button variant="ghost" size="sm">
          <SquarePenIcon className="w-6 h-6 text-blue-600" />
        </Button>
      </UpdateDemandDialog>
    </>
  );
}

export const columns: ColumnDef<Demand>[] = [
  {
    accessorKey: "actions",
    header: "AÇÕES",
    cell: ({ row }) => {
      return <ActionsCell demand={row.original} />;
    },
  },
  {
    accessorKey: "period",
    header: "PERÍODO",
    cell: ({ row }) => {
      const { startDate, endDate } = row.original;
      return <div>{formatDateRange(startDate, endDate)}</div>;
    },
  },
  {
    accessorKey: "skus",
    header: "SKUs",
    cell: ({ row }) => {
      const { demandItems } = row.original;
      return <div>{demandItems.length}</div>;
    },
  },
  {
    accessorKey: "total_plan",
    header: "TOTAL PLAN. (TONS)",
    cell: ({ row }) => {
      const { demandItems } = row.original;
      return <div>{calculateTotalPlan(demandItems)}</div>;
    },
  },
  {
    accessorKey: "total_prod",
    header: "TOTAL PROD. (TONS)",
    cell: ({ row }) => {
      const { demandItems } = row.original;
      return <div>{calculateTotalProd(demandItems)}</div>;
    },
  },
  {
    accessorKey: "status",
    header: "STATUS",
    cell: ({ row }) => {
      const { status } = row.original;
      return (
        <div
          className={cn(
            statusData[status].color,
            "h-[33px] py-5 px-4 flex items-center justify-center text-sm font-medium uppercase"
          )}
        >
          {statusData[status].label}
        </div>
      );
    },
    meta: {
      classNames: {
        cell: "p-0",
      },
    },
  },
];
