import { panels, type Panel } from "~/src/pages/Dashboard/catalog/panels";
import { useAtomValue } from "jotai";
import { userAtom } from "~/src/atoms/auth";

/**
 * useActionBarItems hook
 * @param filterValue
 * @returns Mandatory items, optional items and filtered items
 */
const useActionBarItems = (filterValue: string) => {
  const user = useAtomValue(userAtom);
  const mandatoryItems: Panel[] = [];
  const optionalItems: Panel[] = [];
  if (!user) {
    return { mandatoryItems: [], optionalItems: [], filteredItems: [] };
  }

  const visibleItems = panels.filter((panel) => {
    if (!panel.access) return true;
    return user.roles.some((role) => panel.access?.includes(role));
  });

  const filteredItems = visibleItems.filter((panel) =>
    panel.label.toLowerCase().includes(filterValue.toLowerCase())
  );

  for (const panel of filteredItems) {
    if (panel.mandatory) {
      mandatoryItems.push(panel);
    } else {
      optionalItems.push(panel);
    }
  }
  return { mandatoryItems, optionalItems, filteredItems };
};

export default useActionBarItems;
