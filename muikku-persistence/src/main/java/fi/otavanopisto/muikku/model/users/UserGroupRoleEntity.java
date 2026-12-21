package fi.otavanopisto.muikku.model.users;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class UserGroupRoleEntity extends RoleEntity {

  @Override
  public UserRoleType getType() {
    return UserRoleType.GROUP;
  }

}
