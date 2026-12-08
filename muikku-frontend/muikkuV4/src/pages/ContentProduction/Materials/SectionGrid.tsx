import { ActionIcon, Menu, Tooltip } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import type { MaterialContentNode } from "~/generated/client";
import type { Workspace } from "src/RichContentLoader/coreMaterial/types";
import { PageEditor } from "./PageEditor";
import { PagePreview } from "./PagePreview";
import { SectionHeader } from "./SectionHeader";
import classes from "./MaterialsWorkspace.module.css";
import { useSetAtom } from "jotai";
import { createMaterialPageAtom } from "~/src/atoms/createMaterialPage";
import { useNavigate } from "react-router";
import { useCallback, useState } from "react";
import { contentProductionHref } from "~/src/layouts/ContentProductionLayout/kinds";

/**
 * Props for the SectionGrid component.
 */
interface SectionGridProps {
  section: MaterialContentNode | null;
  pages: MaterialContentNode[];
  page: MaterialContentNode | null;
  workspace: Workspace;
}

/**
 * One grid: header row, then one row per page (editor | saved).
 * Row height follows the taller cell so both columns share one scroll.
 * @param props - The props for the SectionGrid component.
 */
export function SectionGrid(props: SectionGridProps) {
  const { section, pages, page, workspace } = props;
  const sectionTitle = section?.title ?? "Materiaalit";

  return (
    <div className={classes.split}>
      <div className={classes.header}>
        <SectionHeader sectionTitle={sectionTitle} />
      </div>
      <div className={`${classes.header} ${classes.saved}`}>
        <SectionHeader sectionTitle={sectionTitle} />
      </div>

      {pages.map((item, index) => {
        const active = item.path === page?.path;
        return (
          <PageRow
            key={item.workspaceMaterialId ?? item.path}
            page={item}
            folder={section}
            workspace={workspace}
            active={active}
            nextSibling={pages[index + 1] ?? null}
          />
        );
      })}
    </div>
  );
}

/**
 * Props for the PageRow component.
 */
interface PageRowProps {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  active: boolean;
  nextSibling: MaterialContentNode | null;
}

/**
 * Editor cell + saved cell, then an optional + row (left only).
 * @param props - The props for the PageRow component.
 */
function PageRow(props: PageRowProps) {
  const { page, folder, workspace, active, nextSibling } = props;

  return (
    <>
      <div className={classes.cell}>
        <PageEditor page={page} folder={folder} workspace={workspace} />
      </div>
      <div className={`${classes.cell} ${classes.saved}`}>
        <PagePreview
          page={page}
          folder={folder}
          workspace={workspace}
          active={active}
        />
      </div>

      <div className={`${classes.cell} ${classes.plusRow}`}>
        <AddPageMenu
          folder={folder}
          workspace={workspace}
          nextSibling={nextSibling}
        />
      </div>
      <div className={`${classes.cell} ${classes.saved}`} />
    </>
  );
}

/**
 * Props for the AddPageMenu component.
 */
interface AddPageMenuProps {
  folder: MaterialContentNode | null;
  workspace: Workspace;
  nextSibling: MaterialContentNode | null;
}

/**
 * Add page menu. Used in the plus row.
 */
function AddPageMenu(props: AddPageMenuProps) {
  const { folder, workspace, nextSibling } = props;

  const createPage = useSetAtom(createMaterialPageAtom);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  /**
   * Create a blank HTML page after this plus (before nextSibling).
   */
  const handleCreatePage = useCallback(async () => {
    const parentId = folder?.workspaceMaterialId;
    if (parentId == null || creating) return;
    setCreating(true);
    try {
      const node = await createPage({
        parentId,
        nextSiblingId: nextSibling?.workspaceMaterialId ?? null,
      });
      if (node.path) {
        void navigate(
          contentProductionHref(workspace.urlName, "materials", node.path)
        );
      }
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Uuden sivun luominen epäonnistui."
      );
    } finally {
      setCreating(false);
    }
  }, [
    folder?.workspaceMaterialId,
    nextSibling,
    creating,
    createPage,
    navigate,
    workspace.urlName,
  ]);

  return (
    <Menu position="bottom" shadow="md">
      <Menu.Target>
        <Tooltip label="Lisää sivu">
          <ActionIcon
            variant="subtle"
            radius="xl"
            aria-label="Lisää sivu"
            disabled={creating || folder?.workspaceMaterialId == null}
          >
            <IconPlus size={16} />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item disabled={creating} onClick={() => void handleCreatePage()}>
          Lisää uusi sivu
        </Menu.Item>
        <Menu.Item>Liitä leikepöydältä</Menu.Item>
        <Menu.Item>Lisää tiedosto</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
