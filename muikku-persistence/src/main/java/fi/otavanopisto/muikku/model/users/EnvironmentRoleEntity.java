package fi.otavanopisto.muikku.model.users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class EnvironmentRoleEntity extends RoleEntity {

  @Override
  public UserRoleType getType() {
    return UserRoleType.ENVIRONMENT;
  }
  
  public EnvironmentRoleArchetype getArchetype() {
    return archetype;
  }
  
  public void setArchetype(EnvironmentRoleArchetype archetype) {
    this.archetype = archetype;
  }
  
  @Column (nullable = false)
  @Enumerated (EnumType.STRING)
  private EnvironmentRoleArchetype archetype;

}
