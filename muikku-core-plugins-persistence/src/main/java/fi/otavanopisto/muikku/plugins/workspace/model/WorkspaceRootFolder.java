package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceRootFolder extends WorkspaceNode {

  public Long getWorkspaceEntityId() {
    return workspaceEntityId;
  }

  public void setWorkspaceEntityId(Long workspaceEntityId) {
    this.workspaceEntityId = workspaceEntityId;
  }

  @Transient
  public WorkspaceNodeType getType() {
    return WorkspaceNodeType.ROOT_FOLDER;
  }

  @Transient
  @Override
  public String getPath() {
  	return "";
  }
  
  @Column
  private Long workspaceEntityId;
}
