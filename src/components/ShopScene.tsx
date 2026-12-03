import { ArrowLeftIcon, ShoppingBagIcon } from './Icons';

interface ShopSceneProps {
  onBackToMenu: () => void;
}

export function ShopScene({ onBackToMenu }: ShopSceneProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#141614] text-[#ECEAE3]">
      <header className="h-14 shrink-0 border-b border-[#272B27] bg-[#191C19] px-4 lg:px-6 flex items-center justify-between gap-8">
        <span className="font-display text-lg sm:text-xl font-bold tracking-wider text-[#F4F1E8] whitespace-nowrap shrink-0">
          Frontlines 1916
        </span>

        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 rounded-md border border-[#323632] bg-[#1F231F] px-4 py-2 text-xs sm:text-sm font-medium text-[#ECEAE3] hover:bg-[#2A2F2A] hover:text-white whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Menu
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-xl border border-[#2D322D] bg-[#191C19] px-6 py-10 sm:px-8 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[#343934] bg-[#212521] text-[#D99B26]">
            <ShoppingBagIcon className="h-6 w-6" />
          </div>

          <p className="mt-5 text-xs font-medium tracking-wider text-[#9C9A91]">
            Quartermaster Supply Depot
          </p>

          <h1 className="font-display mt-2 text-4xl font-bold tracking-wide text-[#F4F1E8]">
            Coming Soon
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#A5A39A]">
            The Frontlines 1916 shop is currently under construction. New unit
            requisitions and upgrades will be added in a future update.
          </p>

          <div className="mt-7">
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#D99B26] px-6 py-2.5 text-sm font-semibold text-[#141410] hover:bg-[#E7AA33] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26]"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Menu
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
