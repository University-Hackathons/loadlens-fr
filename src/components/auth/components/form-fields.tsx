import type { ComponentProps } from "react";
import { Lock, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { InputPasswordWithToggle } from "@/components/ui/input-password-with-toggle";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/i18n/locale";

type FieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  icon: LucideIcon;
};

export function FormField({ id, label, icon: Icon, ...props }: FieldProps) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </Label>
      <div className="group relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground transition-colors group-focus-within:text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </div>
        <Input {...props} id={id} className="pl-10" />
      </div>
    </div>
  );
}

export function PasswordField({ mode }: { mode: "login" | "register" }) {
  const { copy } = useLocale();
  return (
    <InputPasswordWithToggle
      id={mode + "-password"}
      label={copy.password}
      startIcon={<Lock aria-hidden="true" className="size-5" />}
      autoComplete={mode === "register" ? "new-password" : "current-password"}
      placeholder={copy.enterPassword}
      showPasswordLabel={copy.showPassword}
      hidePasswordLabel={copy.hidePassword}
    />
  );
}
