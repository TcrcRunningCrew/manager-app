import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      // 보이는 크기보다 넓게 눌리도록 여백을 둔다
      className="-m-2 flex h-11 w-14 shrink-0 items-center justify-center p-2 disabled:opacity-40"
    >
      <span
        className={cn(
          "flex h-6 w-10 items-center rounded-full px-[3px] transition-colors",
          checked ? "bg-tcrc-accent" : "bg-tcrc-line",
        )}
      >
        <span
          className={cn(
            "h-[18px] w-[18px] rounded-full transition-transform",
            checked ? "translate-x-4 bg-tcrc-text-inverted" : "bg-tcrc-text-secondary",
          )}
        />
      </span>
    </button>
  );
}
