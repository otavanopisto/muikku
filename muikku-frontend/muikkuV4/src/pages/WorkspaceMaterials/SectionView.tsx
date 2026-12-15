import { Avatar, Group, Image, Stack, Text, Title } from "@mantine/core";
import { useEffect } from "react";
import type { MaterialContentNode } from "~/generated/client";
import { MaterialLoader } from "src/RichContentLoader/";
import type { Workspace } from "src/RichContentLoader/coreMaterial/types";
import classes from "./SectionView.module.css";
import { scrollToElementWhenSettled } from "~/src/utils/materials/scrollElement";
import { useAtomValue } from "jotai";
import {
  workspaceCompositeRepliesAsyncStateAtom,
  workspaceCompositeReplyAtomFamily,
} from "~/src/atoms/workspaceContent";
import { userAtom } from "~/src/atoms/auth";
import { useWorkspaceCover } from "~/src/hooks/useWorkspaceCover";

/**
 * Props for the section column (one folder + its pages).
 */
interface SectionViewProps {
  section: MaterialContentNode | null;
  pages: MaterialContentNode[];
  page: MaterialContentNode | null;
  workspace: Workspace | null;
}

/**
 * Min height while field rendering is still incomplete.
 */
function pageMinHeight(page: MaterialContentNode, index: number): number {
  const base = page.assignmentType ? 360 : 280;
  return base + (index % 3) * 48;
}

/**
 * One folder’s pages. Each page is a MaterialLoader with a min-height shell.
 */
export function SectionView(props: SectionViewProps) {
  const { section, pages, page, workspace } = props;
  const repliesReady =
    useAtomValue(workspaceCompositeRepliesAsyncStateAtom) === "ready";

  const workspaceId = workspace?.id ?? null;
  const pageMaterialId = page?.workspaceMaterialId ?? null;
  const sectionMaterialId = section?.workspaceMaterialId ?? null;

  useEffect(() => {
    if (!workspaceId || !repliesReady) return;
    const id =
      pageMaterialId != null
        ? `p-${pageMaterialId}`
        : sectionMaterialId != null
          ? `s-${sectionMaterialId}`
          : undefined;
    if (!id) return;
    return scrollToElementWhenSettled(() => document.getElementById(id));
  }, [pageMaterialId, sectionMaterialId, workspaceId, repliesReady]);

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <WorkspaceIdentity />
        <Title
          order={1}
          size="h2"
          id={
            section?.workspaceMaterialId != null
              ? `s-${section.workspaceMaterialId}`
              : undefined
          }
        >
          {section?.title ?? "Materiaalit"}
        </Title>
      </Stack>

      {!workspace ? (
        <Text size="sm" c="dimmed">
          Ladataan...
        </Text>
      ) : pages.length === 0 ? (
        <Text size="sm" c="dimmed">
          Tässä kansiossa ei ole sivuja.
        </Text>
      ) : (
        pages.map((item, index) => (
          <SectionPage
            key={item.workspaceMaterialId ?? item.path ?? index}
            page={item}
            folder={section}
            workspace={workspace}
            minHeight={pageMinHeight(item, index)}
          />
        ))
      )}
    </Stack>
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
    <Group gap="sm" wrap="nowrap" className={classes.workspace}>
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

/**
 * Scroll target + min-height shell around MaterialLoader.
 */
function SectionPage(props: {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
  minHeight: number;
}) {
  const { page, folder, workspace, minHeight } = props;

  const user = useAtomValue(userAtom);
  const repliesReady =
    useAtomValue(workspaceCompositeRepliesAsyncStateAtom) === "ready";
  const reply = useAtomValue(
    workspaceCompositeReplyAtomFamily(page.workspaceMaterialId ?? -1)
  );

  if (!repliesReady) {
    return (
      <div
        id={
          page.workspaceMaterialId != null
            ? `p-${page.workspaceMaterialId}`
            : undefined
        }
        className={classes.page}
        style={{ minHeight }}
      />
    );
  }

  return (
    <MaterialLoader
      id={
        page.workspaceMaterialId != null
          ? `p-${page.workspaceMaterialId}`
          : undefined
      }
      className={classes.page}
      style={{ minHeight }}
      material={page}
      workspace={workspace}
      folder={folder ?? undefined}
      compositeReplies={reply}
      config={{
        enableButtons: true,
        answerable: user?.loggedIn ?? false,
      }}
    />
  );
}
