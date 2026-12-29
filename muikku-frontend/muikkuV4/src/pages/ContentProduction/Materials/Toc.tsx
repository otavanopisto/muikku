import { Box, Collapse, Group, Text, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconLock } from "@tabler/icons-react";
import { useNavigate, useParams } from "react-router";
import type { MaterialContentNode } from "~/generated/client";
import { Rail } from "src/components/Rail/Rail";
import { useWorkspaceContentLayout } from "src/layouts/WorkspaceContentLayout/WorkspaceContentLayoutContext";
import {
  contentProductionHref,
  normalizeContentPath,
} from "src/layouts/ContentProductionLayout/kinds";
import { getProductionTocItemChrome } from "./tocChrome";
import {
  buildProductionTocItems,
  groupProductionTocChildren,
  type ProductionTocChildGroup,
  type ProductionTocItem,
} from "./tocItems";
import { useCallback, useMemo } from "react";

/**
 * Props for the content-production materials TOC.
 */
interface TocProps {
  nodes: MaterialContentNode[];
}

/**
 * Navigate inside contentProduction/materials without stacking overlay history.
 */
function useProductionTocNavigate() {
  const navigate = useNavigate();
  const { workspaceUrlName } = useParams();
  const { closeToc } = useWorkspaceContentLayout();

  return useCallback(
    (path: string) => {
      if (!workspaceUrlName || !path) return;
      void navigate(
        contentProductionHref(workspaceUrlName, "materials", path),
        { replace: true }
      );
      closeToc();
    },
    [navigate, workspaceUrlName, closeToc]
  );
}

/**
 * Authoring table of contents. Hidden pages stay visible; locks replace student ticks.
 * Must render inside WorkspaceContentLayout.
 * @param props - The props for the content-production materials TOC.
 */
export function Toc(props: TocProps) {
  const { nodes } = props;
  const { "*": splat = "" } = useParams();
  const activePath = normalizeContentPath(splat);
  const items = useMemo(() => buildProductionTocItems(nodes), [nodes]);
  const go = useProductionTocNavigate();

  if (items.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        Ei näytettäviä materiaaleja.
      </Text>
    );
  }

  return (
    <TocGroupList
      groups={groupProductionTocChildren(items)}
      activePath={activePath}
      go={go}
    />
  );
}

/**
 * Props for a list of grouped TOC children.
 */
interface TocGroupListProps {
  groups: ProductionTocChildGroup[];
  activePath: string;
  go: (path: string) => void;
}

/**
 * Render grouped folders and page rails.
 * @param props - The props for the list of grouped TOC children.
 */
function TocGroupList(props: TocGroupListProps) {
  const { groups, activePath, go } = props;

  return (
    <>
      {groups.map((group) =>
        group.type === "folder" ? (
          <TocFolder
            key={group.item.id}
            item={group.item}
            activePath={activePath}
            go={go}
          />
        ) : (
          <TocPageRail
            key={group.items[0]?.id}
            items={group.items}
            activePath={activePath}
            go={go}
          />
        )
      )}
    </>
  );
}

/**
 * Props for a collapsible folder.
 */
interface TocFolderProps {
  item: ProductionTocItem;
  activePath: string;
  go: (path: string) => void;
}

/**
 * Collapsible folder. Title navigates; chevron only toggles.
 * @param props - The props for the collapsible folder.
 */
function TocFolder(props: TocFolderProps) {
  const { item, activePath, go } = props;
  const [opened, { toggle }] = useDisclosure(true);
  const chrome = getProductionTocItemChrome(item);
  const isActive =
    activePath === item.path || activePath.startsWith(`${item.path}/`);

  return (
    <Box>
      <Group wrap="nowrap" gap={4} py={6} px={4}>
        <UnstyledButton flex={1} miw={0} onClick={() => go(item.path)}>
          <Text size="sm" fw={isActive ? 700 : 600} lineClamp={2} ta="left">
            {item.title}
          </Text>
        </UnstyledButton>
        {chrome.locked && <IconLock size={14} title={chrome.lockLabel} />}
        <UnstyledButton
          onClick={toggle}
          aria-label={opened ? "Sulje kansio" : "Avaa kansio"}
        >
          <IconChevronDown
            size={16}
            style={{
              flexShrink: 0,
              transform: opened ? "rotate(180deg)" : undefined,
              transition: "transform 150ms ease",
            }}
          />
        </UnstyledButton>
      </Group>
      <Collapse expanded={opened}>
        <Box pl="sm">
          <TocGroupList
            groups={groupProductionTocChildren(item.children)}
            activePath={activePath}
            go={go}
          />
        </Box>
      </Collapse>
    </Box>
  );
}

/**
 * Props for a rail of pages.
 */
interface TocPageRailProps {
  items: ProductionTocItem[];
  activePath: string;
  go: (path: string) => void;
}

/**
 * Rail of pages. Lock bullet when hidden or view-restricted.
 * @param props - The props for the rail of pages.
 */
function TocPageRail(props: TocPageRailProps) {
  const { items, activePath, go } = props;

  return (
    <Rail>
      {items.map((item) => {
        const chrome = getProductionTocItemChrome(item);
        const isActive = activePath === item.path;
        return (
          <Rail.Item
            key={item.id}
            color={chrome.color}
            filled={false}
            active={isActive}
            bullet={
              chrome.locked ? <IconLock size={12} stroke={2} /> : undefined
            }
            onClick={() => go(item.path)}
          >
            <Text size="sm" fw={isActive ? 700 : 400} title={chrome.lockLabel}>
              {item.title}
            </Text>
            {chrome.kindLabel && (
              <Group
                gap={8}
                wrap="nowrap"
                align="center"
                mt={8}
                bg="var(--mantine-color-default-hover)"
                w="fit-content"
                pr={4}
              >
                <Box
                  w={3}
                  h="1.5em"
                  style={{
                    flexShrink: 0,
                    borderRadius: 1,
                    background: chrome.color
                      ? `var(--mantine-color-${chrome.color}-6)`
                      : "var(--mantine-color-dimmed)",
                  }}
                />
                <Text size="xs">{chrome.kindLabel}</Text>
              </Group>
            )}
          </Rail.Item>
        );
      })}
    </Rail>
  );
}
