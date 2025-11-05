import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PlusIcon } from "lucide-react";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1 bg-secondary-100">
        <div className="px-32 py-8 flex-1">
          {/* CONTENT BELOW */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold uppercase">
              Demandas de produção de latinhas
            </h2>

            <button className="bg-primary-500 text-white w-fit py-2 px-4 rounded-xs flex items-center justify-center gap-2 cursor-pointer">
              <PlusIcon className="w-5 h-5" />
              Adicionar
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
