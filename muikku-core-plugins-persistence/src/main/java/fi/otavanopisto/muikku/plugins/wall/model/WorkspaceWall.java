package fi.otavanopisto.muikku.plugins.wall.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceWall extends Wall {

  public Long getWorkspace() {
    return workspace;
  }

  public void setWorkspace(Long workspace) {
    this.workspace = workspace;
  }

  @Override
  @Transient
  public WallType getWallType() {
    return WallType.WORKSPACE;
  }
  
  @Override
  @Transient
  public String getTypeId() {
    return getWorkspace().toString();
  }
  
  @Column (name = "workspace_id", unique = true)
  private Long workspace;
}
