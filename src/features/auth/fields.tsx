"use client";
import { Controller, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { languages, useLocale } from "@/i18n/locale";

export function Preferences({ preview = false }: { preview?: boolean } = {}) {
  const { copy, changeLocale } = useLocale();
  return (
    <div>
      <Label
        htmlFor="register-language"
        className="mb-1.5 block text-sm font-medium"
      >
        {copy.preferred}
      </Label>
      <Controller
        name="language"
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={(value) => {
              if (!value) return;
              field.onChange(value);
              if (preview) changeLocale(value);
            }}
            items={languages}
          >
            <SelectTrigger id="register-language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="min-w-0">
              {languages.map(({ value, label }) => (
                <SelectItem key={value} value={value} lang={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}
export function RoleField() {
  const { copy } = useLocale();
  const { register } = useFormContext();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{copy.choice}</legend>
      <div className="form-grid">
        {(["athlete", "coach"] as const).map((role) => (
          <Label key={role}>
            <input type="radio" {...register("choice")} value={role} />
            {copy[role]}
          </Label>
        ))}
      </div>
    </fieldset>
  );
}
