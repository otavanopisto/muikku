import {
  ActionIcon,
  Avatar,
  EmptyState,
  Group,
  Image,
  Menu,
  Stack,
  Tabs,
  Title,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { IconFileText, IconPlus } from "@tabler/icons-react";
import type { MaterialContentNode } from "~/generated/client";
import type { Workspace } from "src/RichContentLoader/coreMaterial/types";
import { PageEditor } from "./PageEditor";
import { PagePreview } from "./PagePreview";
import classes from "./SectionGrid.module.css";
import { useSetAtom } from "jotai";
import {
  createMaterialPageAtom,
  pasteMaterialPageAtom,
} from "~/src/atoms/createMaterialPage";
import { useNavigate } from "react-router";
import { useCallback, useEffect, useState } from "react";
import { contentProductionHref } from "~/src/layouts/ContentProductionLayout/kinds";
import { readMaterialPageClipboard } from "~/src/utils/helpers";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useElementSize, useMediaQuery } from "@mantine/hooks";
import { scrollToElementWhenSettled } from "~/src/utils/materials/scrollElement";
import { useWorkspaceCover } from "~/src/hooks/useWorkspaceCover";

const STACK_DURATION = 0.4;
/** Keep in sync with `@container (min-width: 80rem)` in the CSS. */
const SIDE_BY_SIDE_MIN_PX = 80 * 16;
const SHADOW_NONE = "0 0 0 0 rgb(0 0 0 / 0)";
const SHADOW_FRONT_RIGHT = "16px 0 20px -12px rgb(0 0 0 / 0.45)";
const SHADOW_FRONT_LEFT = "-16px 0 20px -12px rgb(0 0 0 / 0.45)";
const STACK_EASE = [0.4, 0, 0.2, 1] as const;
type StackCustom = { overlap: boolean; frontShadow: string };
const columnVariants: Variants = {
  rest: {
    zIndex: 1,
    scale: 1,
    boxShadow: SHADOW_NONE,
  },
  front: ({ overlap, frontShadow }: StackCustom) => ({
    zIndex: [1, 2],
    scale: 1,
    boxShadow: overlap ? [SHADOW_NONE, frontShadow] : SHADOW_NONE,
    transition: {
      duration: STACK_DURATION,
      ease: STACK_EASE,
      zIndex: { duration: STACK_DURATION, times: [0.45, 0.45] },
    },
  }),
  back: ({ overlap, frontShadow }: StackCustom) => ({
    zIndex: [2, 1],
    scale: overlap ? 0.985 : 1,
    boxShadow: overlap ? [frontShadow, SHADOW_NONE] : SHADOW_NONE,
    transition: {
      duration: STACK_DURATION,
      ease: STACK_EASE,
      zIndex: { duration: STACK_DURATION, times: [0.45, 0.45] },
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
  const isMobile = useMediaQuery("(max-width: 47.99em)", false, {
    getInitialValueInEffect: false,
  });

  const overlap =
    !isMobile && splitWidth > 0 && splitWidth < SIDE_BY_SIDE_MIN_PX;

  const [front, setFront] = useState<"editor" | "preview">("editor");

  /**
   * Bring the buried column to the front.
   */
  const bringBackToFront = useCallback(() => {
    setFront((value) => (value === "editor" ? "preview" : "editor"));
  }, []);

  const sectionTitle = section?.title ?? "Materiaalit";
  const splitRows = pages.length === 0 ? 2 : 1 + pages.length * 2;
  const backLabel = front === "editor" ? "Esikatselu" : "Muokkaus";
  const handleSide = front === "editor" ? "end" : "start";

  useEffect(() => {
    const id =
      page?.workspaceMaterialId != null
        ? `p-${page.workspaceMaterialId}`
        : section?.workspaceMaterialId != null
          ? `s-${section.workspaceMaterialId}`
          : undefined;
    if (!id) return;
    return scrollToElementWhenSettled(() => document.getElementById(id));
  }, [page?.workspaceMaterialId, section?.workspaceMaterialId]);

  return (
    <div ref={splitRef} className={classes.splitWrap}>
      {isMobile && (
        <Tabs
          value={front}
          onChange={(value) => {
            if (value === "editor" || value === "preview") setFront(value);
          }}
          className={classes.columnTabs}
          radius="xs"
        >
          <Tabs.List grow>
            <Tabs.Tab value="editor">Muokkaus</Tabs.Tab>
            <Tabs.Tab value="preview">Esikatselu</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      )}

      <AnimatePresence>
        {overlap && (
          <motion.div
            key={handleSide}
            className={classes.stackHandleSlot}
            data-side={handleSide}
            initial={{ x: handleSide === "end" ? "110%" : "-110%" }}
            animate={{ x: 0 }}
            exit={{ x: handleSide === "end" ? "110%" : "-110%" }}
            transition={{ duration: 0.35, ease: STACK_EASE }}
          >
            <UnstyledButton
              className={classes.stackHandle}
              onClick={bringBackToFront}
              aria-label={`Tuo ${backLabel.toLowerCase()} eteen`}
            >
              <span className={classes.stackHandleLabel}>{backLabel}</span>
            </UnstyledButton>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        className={classes.split}
        data-front={isMobile || overlap ? front : undefined}
        data-mode={isMobile ? "tabs" : overlap ? "stack" : undefined}
        style={{ ["--split-rows"]: splitRows } as React.CSSProperties}
      >
        <motion.div
          className={`${classes.col} ${classes.colEditor}`}
          initial={false}
          animate={overlap ? (front === "editor" ? "front" : "back") : "rest"}
          variants={columnVariants}
          custom={{ overlap, frontShadow: SHADOW_FRONT_RIGHT }}
          style={{ originX: 0.9, originY: 1 }}
          inert={isMobile && front !== "editor" ? true : undefined}
        >
          <div
            className={`${classes.scrollTarget}`}
            id={
              section?.workspaceMaterialId != null
                ? `s-${section.workspaceMaterialId}`
                : undefined
            }
          >
            <Stack gap="xs">
              <WorkspaceIdentity />
              <Title order={1} size="h2">
                {sectionTitle}
              </Title>
            </Stack>
          </div>
          {pages.length === 0 ? (
            <div className={`${classes.cell} ${classes.plusRow}`}>
              <EmptyState
                icon={<IconFileText />}
                title="Tässä kansiossa ei ole sivuja"
              >
                <EmptyState.Description>
                  Tässä kansiossa ei ole sivuja. Voit lisätä sivuja +
                  -painikkeella.
                </EmptyState.Description>
                <EmptyState.Actions>
                  <AddPageMenu
                    folder={section}
                    workspace={workspace}
                    nextSibling={null}
                  />
                </EmptyState.Actions>
              </EmptyState>
            </div>
          ) : (
            pages.map((item, index) => (
              <EditorPageSlot
                key={item.workspaceMaterialId ?? item.path}
                page={item}
                folder={section}
                workspace={workspace}
                nextSibling={pages[index + 1] ?? null}
                active={item.path === page?.path}
              />
            ))
          )}
        </motion.div>
        <motion.div
          className={`${classes.col} ${classes.colPreview}`}
          initial={false}
          animate={overlap ? (front === "preview" ? "front" : "back") : "rest"}
          variants={columnVariants}
          custom={{ overlap, frontShadow: SHADOW_FRONT_LEFT }}
          style={{ originX: 0.1, originY: 1 }}
          inert={isMobile && front !== "preview" ? true : undefined}
        >
          <div className={`${classes.header}`}>
            <Stack gap="xs">
              <WorkspaceIdentity />
              <Title order={1} size="h2">
                {sectionTitle}
              </Title>
            </Stack>
          </div>
          {pages.length === 0 ? (
            <div className={`${classes.cell} ${classes.plusRow}`}>
              <EmptyState
                icon={<IconFileText />}
                title="Tässä kansiossa ei ole sivuja"
              >
                <EmptyState.Description>
                  Tässä kansiossa ei ole sivuja. Voit lisätä sivuja sisällön
                  muokkauksessa + -painikkeella.
                </EmptyState.Description>
              </EmptyState>
            </div>
          ) : (
            pages.map((item) => (
              <PreviewPageSlot
                key={item.workspaceMaterialId ?? item.path}
                page={item}
                folder={section}
                workspace={workspace}
                active={item.path === page?.path}
              />
            ))
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Props for one editor page and its plus row.
 */
interface EditorPageSlotProps {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  nextSibling: MaterialContentNode | null;
  active: boolean;
}

/**
 * Editor page + plus row. Fragment so both cells sit on the column subgrid.
 */
function EditorPageSlot(props: EditorPageSlotProps) {
  const { page, folder, workspace, nextSibling, active } = props;
  return (
    <>
      <div
        className={`${classes.cell} ${classes.scrollTarget}`}
        id={
          page.workspaceMaterialId != null
            ? `p-${page.workspaceMaterialId}`
            : undefined
        }
        data-flash={active || undefined}
      >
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
 * Props for one preview page and its spacer row.
 */
interface PreviewPageSlotProps {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  active: boolean;
}

/**
 * Preview page + spacer (same row as the plus). Fragment for the subgrid.
 */
function PreviewPageSlot(props: PreviewPageSlotProps) {
  const { page, folder, workspace, active } = props;
  return (
    <>
      <div className={classes.cell} data-flash={active || undefined}>
        <PagePreview page={page} folder={folder} workspace={workspace} />
      </div>
      <div className={`${classes.cell}`} />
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
          contentProductionHref(workspace.urlName, "materials", node.path),
          { replace: true }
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
          contentProductionHref(workspace.urlName, "materials", node.path),
          { replace: true }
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

/**
 * Compact workspace thumbnail + name at the top of the reading column.
 */
function WorkspaceIdentity() {
  const cover = useWorkspaceCover();
  if (!cover) {
    return null;
  }
  return (
    <Group gap="sm" wrap="nowrap">
      {cover.coverFailed ? (
        <Avatar size={36} radius="sm" color="gray">
          {cover.initials}
        </Avatar>
      ) : (
        <Image
          src={cover.coverSrc}
          w={36}
          h={36}
          radius="sm"
          fit="cover"
          alt=""
          onError={cover.onCoverError}
        />
      )}
      <Title order={3} size="h4" fw={600} lineClamp={2}>
        {cover.title}
      </Title>
    </Group>
  );
}
