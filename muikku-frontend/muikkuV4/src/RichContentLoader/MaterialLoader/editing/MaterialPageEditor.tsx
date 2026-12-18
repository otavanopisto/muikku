import {
  Anchor,
  Loader,
  NumberInput,
  Select,
  Stack,
  Tabs,
  Text,
  TextInput,
} from "@mantine/core";
import classes from "../../coreMaterial/MaterialPage.module.css";
import { useMaterialContentContext } from "../../coreMaterial/MaterialContentProvider";
import { useAtomValue } from "jotai";
import {
  pageAttachmentsAsyncStateAtomFamily,
  pageAttachmentsAtomFamily,
} from "~/src/atoms/workspaceMaterialAttachments";
import type {
  Language,
  MaterialAI,
  MaterialContentNode,
} from "~/generated/client";
import type { MaterialPageDraft } from "~/src/atoms/workspaceContentDrafts";
import { LicenseSelector } from "./LicenseSelector";
import {
  MATERIAL_AUTHOR,
  MuikkuEditor,
} from "~/src/components/tiptap-templates/muikku-editor";
import type { Editor } from "@tiptap/core";

// Tabs are included here as private components because they are only
// used in this MaterialPageEditor component.

/**
 * In-place authoring body: Sisältö / Tiedot / Liitteet.
 * Only mounted when editing.active.
 */
export function MaterialPageEditor() {
  const { material, workspace, editing } = useMaterialContentContext();

  if (!editing?.active) {
    return null;
  }

  return (
    <Tabs defaultValue="content" color="teal">
      <Tabs.List grow className={classes.tabsList}>
        <Tabs.Tab value="content" className={classes.tab}>
          Sisältö
        </Tabs.Tab>
        <Tabs.Tab value="info" className={classes.tab}>
          Tiedot
        </Tabs.Tab>
        <Tabs.Tab value="attachments" className={classes.tab}>
          Liitteet
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="content">
        <ContentTab
          page={material}
          savedHtml={editing.savedHtml ?? material.html ?? ""}
          onEditorReady={(editor) => editing.onEditorReady?.(editor)}
          onTitleChange={(title) => editing.onTitleChange?.(title)}
          onHtmlChange={(html) => editing.onHtmlChange?.(html)}
        />
      </Tabs.Panel>
      <Tabs.Panel value="info">
        <div className={classes.panel}>
          <MetadataTab
            page={material}
            onPatch={(patch) => editing.onPatch?.(patch)}
          />
        </div>
      </Tabs.Panel>
      <Tabs.Panel value="attachments">
        <div className={classes.panel}>
          <AttachmentsTab
            workspaceMaterialId={material.workspaceMaterialId}
            workspaceUrlName={workspace.urlName}
          />
        </div>
      </Tabs.Panel>
    </Tabs>
  );
}

/**
 * Props for the content tab.
 */
interface ContentTabProps {
  page: MaterialContentNode;
  savedHtml: string;
  onTitleChange: (title: string) => void;
  onHtmlChange: (html: string) => void;
  onEditorReady: (editor: Editor | null) => void;
}

/**
 * Content tab for the material page editor.
 * @param props - The props for the content tab.
 */
function ContentTab(props: ContentTabProps) {
  const { page, savedHtml, onTitleChange, onHtmlChange, onEditorReady } = props;

  return (
    <>
      <div className={classes.titleBar}>
        <TextInput
          variant="unstyled"
          aria-label="Otsikko"
          placeholder="Otsikko"
          classNames={{ input: classes.titleInput }}
          value={page.title ?? ""}
          onChange={(event) => onTitleChange(event.currentTarget.value)}
        />
      </div>
      <div className={classes.panelEditor}>
        <MuikkuEditor
          key={page.workspaceMaterialId}
          className="muikku-editor--material-editor"
          content={savedHtml}
          features={MATERIAL_AUTHOR}
          minRows={16}
          editable
          onChange={onHtmlChange}
          onEditorReady={onEditorReady}
        />
      </div>
    </>
  );
}

/**
 * Props for the attachments tab.
 */
interface AttachmentsTabProps {
  workspaceMaterialId: number | undefined;
  workspaceUrlName: string;
}

/**
 * Attachments tab for the material page editor.
 * @param props - The props for the attachments tab.
 */
function AttachmentsTab(props: AttachmentsTabProps) {
  const { workspaceMaterialId, workspaceUrlName } = props;

  if (workspaceMaterialId == null) {
    return (
      <Text size="sm" c="dimmed">
        Ei liitteitä. Lataus kytketään myöhemmin.
      </Text>
    );
  }

  return (
    <AttachmentsList
      parentId={workspaceMaterialId}
      workspaceUrlName={workspaceUrlName}
    />
  );
}

/**
 * Props for the attachments list.
 */
interface AttachmentsListProps {
  parentId: number;
  workspaceUrlName: string;
}

/**
 * Subscribes to the attachments family only when parentId is known.
 * @param props - The props for the attachments list.
 */
function AttachmentsList(props: AttachmentsListProps) {
  const { parentId, workspaceUrlName } = props;
  const state = useAtomValue(pageAttachmentsAsyncStateAtomFamily(parentId));
  const attachments = useAtomValue(pageAttachmentsAtomFamily(parentId));

  if (state === "loading" || state === "idle") {
    return <Loader size="sm" />;
  }

  if (state === "error") {
    return (
      <Text size="sm" c="red">
        Liitteiden lataus epäonnistui.
      </Text>
    );
  }

  if (attachments.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        Ei liitteitä. Lataus kytketään myöhemmin.
      </Text>
    );
  }

  return (
    <Stack gap="xs">
      {attachments.map((file) => (
        <Anchor
          key={file.id}
          href={`/workspace/${workspaceUrlName}/materials/${file.path}`}
          size="sm"
          target="_blank"
          rel="noreferrer"
        >
          {file.title || file.path}
        </Anchor>
      ))}
    </Stack>
  );
}

/**
 * Props for the metadata tab.
 */
interface MetadataTabProps {
  page: MaterialContentNode;
  onPatch: (patch: MaterialPageDraft) => void;
}

/**
 * Metadata tab for the material page editor.
 * @param props - The props for the metadata tab.
 */
function MetadataTab(props: MetadataTabProps) {
  const { page, onPatch } = props;

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        Tuottajat kytketään myöhemmin.
      </Text>
      <LicenseSelector
        value={page.license ?? ""}
        onChange={(license) => onPatch({ license })}
      />
      <TextInput
        label="Lisätiedot"
        value={page.extraInfo ?? ""}
        onChange={(event) => onPatch({ extraInfo: event.currentTarget.value })}
      />
      <Select
        label="Kieli"
        data={[
          { value: "", label: "Peritty" },
          { value: "fi", label: "Suomi" },
          { value: "en", label: "English" },
          { value: "sv", label: "Svenska" },
        ]}
        value={page.titleLanguage ?? ""}
        allowDeselect={false}
        onChange={(value) => onPatch({ titleLanguage: value as Language })}
      />
      <Select
        label="Tekoälyn käyttö"
        data={[
          { value: "", label: "Ei määritelty" },
          { value: "ALLOWED", label: "Sallittu" },
          { value: "DISALLOWED", label: "Ei sallittu" },
        ]}
        value={page.ai ?? ""}
        allowDeselect={false}
        onChange={(value) =>
          onPatch({
            ai:
              value === "ALLOWED" || value === "DISALLOWED"
                ? (value as MaterialAI)
                : undefined,
          })
        }
      />
      <NumberInput
        label="Enimmäispisteet"
        decimalScale={2}
        min={0}
        value={page.maxPoints ?? ""}
        onChange={(value) =>
          onPatch({
            maxPoints: typeof value === "number" ? value : undefined,
          })
        }
      />
    </Stack>
  );
}
