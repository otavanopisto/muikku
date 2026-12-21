package fi.otavanopisto.muikku.model.users;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.validation.constraints.NotNull;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class SystemRoleEntity extends RoleEntity {

  @Override
  public UserRoleType getType() {
    return UserRoleType.SYSTEM;
  }

  public SystemRoleType getRoleType() {
    return roleType;
  }

  public void setRoleType(SystemRoleType roleType) {
    this.roleType = roleType;
  }

  @NotNull
  @Column (nullable = false)
  @Enumerated (EnumType.STRING)
  private SystemRoleType roleType;
}
