import Image from "next/image";
import { MenuIcon } from "lucide-react";

export function Header() {
  return (
    <header className=" bg-secondary-500 py-0 px-4 flex items-center justify-between">
      <div className="relative flex items-center gap-4">
        <button aria-label="Open menu" className="text-primary-500 my-3">
          <MenuIcon className="w-7 h-7" />
        </button>

        <div className="h-full flex items-center">
          <Image
            src="/smi-logo-eng.png"
            alt="SMI Engineering"
            width={140}
            height={40}
            className="h-8 w-auto md:h-9"
            priority
          />
        </div>
      </div>

      <div className="ml-auto">
        <div className="w-8 h-8 my-3 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-semibold">
          LM
        </div>
      </div>
    </header>
  );
}
