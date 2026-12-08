import { Combobox, InputBase, useCombobox, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";
/**
 * Option for MuikkuSelect
 */
export interface MuikkuSelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

/**
 * Props for MuikkuSelect
 */
interface MuikkuSelectProps {
  label?: string;
  options: MuikkuSelectOption[];
  value: string | null;
  onChange: (value: string) => void;
}

/**
 * Select built on Mantine Combobox.
 * @param props - Options, current value, and change handler
 * @returns Select control
 */
export function MuikkuSelect({
  label,
  options,
  value,
  onChange,
}: MuikkuSelectProps) {
  const combobox = useCombobox();
  const selected = options.find((option) => option.value === value);
  const { t } = useTranslation();
  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(nextValue) => {
        onChange(nextValue);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          component="button"
          type="button"
          pointer
          label={label}
          rightSection={<Combobox.Chevron />}
          rightSectionPointerEvents="none"
          onClick={() => combobox.toggleDropdown()}
        >
          {selected?.label ?? (
            <Text>{selected?.label ?? t("labels.selectPlaceholder")}</Text>
          )}
        </InputBase>
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>
          {options.map((option) => (
            <Combobox.Option
              key={option.value}
              value={option.value}
              active={value === option.value}
            >
              {option.icon}
              <Text>{option.label}</Text>
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
