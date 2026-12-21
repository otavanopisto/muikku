package fi.otavanopisto.muikku.model.workspace;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;

import fi.otavanopisto.muikku.model.users.RoleEntity;
import fi.otavanopisto.muikku.model.users.UserRoleType;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceRoleEntity extends RoleEntity {

  @Override
  public UserRoleType getType() {
    return UserRoleType.WORKSPACE;
  }
  
  public WorkspaceRoleArchetype getArchetype() {
    return archetype;
  }
  
  public void setArchetype(WorkspaceRoleArchetype archetype) {
    this.archetype = archetype;
  }
  
  @Column (unique = true)
  @Enumerated (EnumType.STRING)
  private WorkspaceRoleArchetype archetype;
}
