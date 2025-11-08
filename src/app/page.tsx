"use client";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useGetDemands } from "@/hooks/useDemand";
import { PlusIcon } from "lucide-react";
import { columns } from "./columns";
import { DataTable } from "./data-table";

import { CreateDemandDialog } from "@/components/Modals/CreateDemandDialog";

export default function Home() {
  const { data: demands } = useGetDemands();

  return (
    <main className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1 bg-secondary-100">
        <div className="px-32 py-8 flex-1">
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold uppercase">
              Demandas de produção de latinhas
            </h2>

            <CreateDemandDialog>
              <Button variant="default">
                <PlusIcon className="w-5 h-5" />
                Adicionar
              </Button>
            </CreateDemandDialog>

            <DataTable columns={columns} data={demands || []} />
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
