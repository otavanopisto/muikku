import { ActionIcon, Menu, Tooltip } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import type { MaterialContentNode } from "~/generated/client";
import type { Workspace } from "src/RichContentLoader/coreMaterial/types";
import { PageEditor } from "./PageEditor";
import { PagePreview } from "./PagePreview";
import { SectionHeader } from "./SectionHeader";
import classes from "./MaterialsWorkspace.module.css";
import { useSetAtom } from "jotai";
import {
  createMaterialPageAtom,
  pasteMaterialPageAtom,
} from "~/src/atoms/createMaterialPage";
import { useNavigate } from "react-router";
import { useCallback, useState } from "react";
import { contentProductionHref } from "~/src/layouts/ContentProductionLayout/kinds";
import { readMaterialPageClipboard } from "~/src/utils/helpers";
import { motion, type Variants } from "framer-motion";
import { useElementSize } from "@mantine/hooks";

const SWAP_DURATION = 0.5;
/** Keep in sync with `@container (min-width: 80rem)` in the CSS. */
const SIDE_BY_SIDE_MIN_PX = 80 * 16;
const SHADOW_NONE = "0 0 0 0 rgb(0 0 0 / 0)";
const SHADOW_LIFT = "0 -28px 40px rgb(0 0 0 / 0.4)";
const SHADOW_FRONT = "16px 0 28px rgb(0 0 0 / 0.45)";

const swapTransition = {
  duration: SWAP_DURATION,
  ease: "easeInOut" as const,
  times: [0, 0.5, 1],
};
const columnVariants: Variants = {
  front: (overlap: boolean) => ({
    zIndex: [1, 1, 2],
    scale: [1, 1, 1],
    boxShadow: overlap ? [SHADOW_NONE, SHADOW_LIFT, SHADOW_FRONT] : SHADOW_NONE,
    transition: {
      ...swapTransition,
      zIndex: { duration: SWAP_DURATION, times: [0, 0.5, 0.5] },
    },
  }),
  back: (overlap: boolean) => ({
    zIndex: [2, 2, 1],
    scale: [1, 0.99, 1],
    boxShadow: overlap
      ? [SHADOW_FRONT, "0 24px 32px rgb(0 0 0 / 0.2)", SHADOW_NONE]
      : SHADOW_NONE,
    transition: {
      ...swapTransition,
      zIndex: { duration: SWAP_DURATION, times: [0, 0.5, 0.5] },
    },
  }),
};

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
 * Two columns on one parent grid. Subgrid keeps matching rows
 * (header, page, plus) the same height across editor and preview.
 * @param props - The props for the SectionGrid component.
 */
export function SectionGrid(props: SectionGridProps) {
  const { section, pages, page, workspace } = props;

  const { ref: splitRef, width: splitWidth } = useElementSize();
  const overlap = splitWidth > 0 && splitWidth < SIDE_BY_SIDE_MIN_PX;
  const [swapped, setSwapped] = useState(false);

  /**
   * Test-only: swap editor/preview columns with a layout animation.
   */
  const handleSwap = useCallback(() => {
    setSwapped((value) => !value);
  }, []);

  /**
   * Swap when the right-hand column is clicked, unless the click was on
   * a control (plus menu, inputs, links).
   * @param event - Click on the column
   */
  const handleRightColumnClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest("a, button, input, textarea, select, [role='menu']")
      ) {
        return;
      }
      handleSwap();
    },
    [handleSwap]
  );

  const sectionTitle = section?.title ?? "Materiaalit";
  const splitRows = 1 + pages.length * 2;
  return (
    <motion.div
      ref={splitRef}
      className={classes.split}
      data-swapped={swapped || undefined}
      style={{ ["--split-rows"]: splitRows } as React.CSSProperties}
      layoutRoot
    >
      <motion.div
        className={`${classes.col} ${classes.colEditor}`}
        data-swap-hit={swapped || undefined}
        onClick={swapped ? handleRightColumnClick : undefined}
        layout="position"
        initial={false}
        animate={swapped ? "back" : "front"}
        variants={columnVariants}
        custom={overlap}
        style={{ originX: 0.9, originY: 1 }}
      >
        <div className={classes.header}>
          <SectionHeader sectionTitle={sectionTitle} />
        </div>
        {pages.map((item, index) => (
          <EditorPageSlot
            key={item.workspaceMaterialId ?? item.path}
            page={item}
            folder={section}
            workspace={workspace}
            nextSibling={pages[index + 1] ?? null}
          />
        ))}
      </motion.div>
      <motion.div
        className={`${classes.col} ${classes.colPreview}`}
        data-swap-hit={!swapped || undefined}
        onClick={!swapped ? handleRightColumnClick : undefined}
        layout="position"
        initial={false}
        animate={swapped ? "front" : "back"}
        variants={columnVariants}
        custom={overlap}
        style={{ originX: 0.9, originY: 1 }}
      >
        <div className={`${classes.header} ${classes.saved}`}>
          <SectionHeader sectionTitle={sectionTitle} />
        </div>
        {pages.map((item) => (
          <PreviewPageSlot
            key={item.workspaceMaterialId ?? item.path}
            page={item}
            folder={section}
            workspace={workspace}
            active={item.path === page?.path}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

/**
 * Editor page + plus row. Fragment so both cells sit on the column subgrid.
 */
function EditorPageSlot(props: {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  nextSibling: MaterialContentNode | null;
}) {
  const { page, folder, workspace, nextSibling } = props;
  return (
    <>
      <div className={classes.cell}>
        <PageEditor page={page} folder={folder} workspace={workspace} />
      </div>
      <div className={`${classes.cell} ${classes.plusRow}`}>
        <AddPageMenu
          folder={folder}
          workspace={workspace}
          nextSibling={nextSibling}
        />
      </div>
    </>
  );
}

/**
 * Preview page + spacer (same row as the plus). Fragment for the subgrid.
 */
function PreviewPageSlot(props: {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  active: boolean;
}) {
  const { page, folder, workspace, active } = props;
  return (
    <>
      <div className={`${classes.cell} ${classes.saved}`}>
        <PagePreview
          page={page}
          folder={folder}
          workspace={workspace}
          active={active}
        />
      </div>
      <div
        className={`${classes.cell} ${classes.extraCell} ${classes.saved}`}
      />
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
  const pastePage = useSetAtom(pasteMaterialPageAtom);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [canPaste, setCanPaste] = useState(
    () => readMaterialPageClipboard() != null
  );

  /**
   * Refresh paste availability when the plus menu opens.
   * @param opened - Menu open state
   */
  const handleMenuChange = useCallback((opened: boolean) => {
    if (opened) setCanPaste(readMaterialPageClipboard() != null);
  }, []);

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

  /**
   * Clone the copied page after this plus (before nextSibling).
   */
  const handlePastePage = useCallback(async () => {
    const parentId = folder?.workspaceMaterialId;
    const copied = readMaterialPageClipboard();
    if (parentId == null || copied == null || creating) return;
    setCreating(true);
    try {
      const node = await pastePage({
        parentId,
        nextSiblingId: nextSibling?.workspaceMaterialId ?? null,
        copyMaterialId: copied.workspaceMaterialId,
        copyWorkspaceId: copied.workspaceId,
      });
      if (node.path) {
        void navigate(
          contentProductionHref(workspace.urlName, "materials", node.path)
        );
      }
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Sivun liittäminen epäonnistui."
      );
    } finally {
      setCreating(false);
    }
  }, [
    folder?.workspaceMaterialId,
    nextSibling,
    creating,
    pastePage,
    navigate,
    workspace.urlName,
  ]);

  return (
    <Menu position="bottom" shadow="md" onChange={handleMenuChange}>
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
        <Menu.Item
          disabled={creating || !canPaste}
          onClick={() => void handlePastePage()}
        >
          Liitä leikepöydältä
        </Menu.Item>
        <Menu.Item>Lisää tiedosto</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
