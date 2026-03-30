import type { ReactNode } from "react";

interface TabButtonProps {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}

export const TabButton = ({ active, children, onClick }: TabButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-terracotta text-card shadow-soft"
          : "bg-card text-ink/70 ring-1 ring-line hover:bg-lavender/20 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
};
