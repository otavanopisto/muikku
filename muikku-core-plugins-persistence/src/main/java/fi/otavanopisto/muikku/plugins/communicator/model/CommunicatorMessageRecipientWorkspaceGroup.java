package fi.otavanopisto.muikku.plugins.communicator.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.muikku.model.workspace.WorkspaceRoleArchetype;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class CommunicatorMessageRecipientWorkspaceGroup extends CommunicatorMessageRecipientGroup {

  public Long getWorkspaceEntityId() {
    return workspaceEntityId;
  }

  public void setWorkspaceEntityId(Long workspaceEntityId) {
    this.workspaceEntityId = workspaceEntityId;
  }
  
  public WorkspaceRoleArchetype getArchetype() {
    return archetype;
  }

  public void setArchetype(WorkspaceRoleArchetype archetype) {
    this.archetype = archetype;
  }

  @Column (nullable = false)
  @NotNull
  private Long workspaceEntityId;
  
  @Column (nullable = false)
  @Enumerated (EnumType.STRING)
  private WorkspaceRoleArchetype archetype;
}
