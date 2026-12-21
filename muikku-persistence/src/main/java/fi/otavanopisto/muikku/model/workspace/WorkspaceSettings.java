package fi.otavanopisto.muikku.model.workspace;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class WorkspaceSettings {

  public Long getId() {
    return id;
  }

  public WorkspaceRoleEntity getDefaultWorkspaceUserRole() {
    return defaultWorkspaceUserRole;
  }

  public void setDefaultWorkspaceUserRole(WorkspaceRoleEntity defaultWorkspaceUserRole) {
    this.defaultWorkspaceUserRole = defaultWorkspaceUserRole;
  }
  
  public WorkspaceEntity getWorkspaceEntity() {
    return workspaceEntity;
  }

  public void setWorkspaceEntity(WorkspaceEntity workspaceEntity) {
    this.workspaceEntity = workspaceEntity;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private WorkspaceEntity workspaceEntity;
  
  @ManyToOne
  private WorkspaceRoleEntity defaultWorkspaceUserRole;
}
