package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;

import fi.otavanopisto.muikku.model.workspace.WorkspaceEntity;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceGroupPermission extends GroupPermission {

  // TODO: Unique all?
  
  public WorkspaceEntity getWorkspace() {
    return workspace;
  }

  public void setWorkspace(WorkspaceEntity workspace) {
    this.workspace = workspace;
  }

  @ManyToOne
  private WorkspaceEntity workspace;
}
