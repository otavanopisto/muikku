package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class ResourceRolePermission extends RolePermission {

  // TODO: Unique all?

  public ResourceRights getResourcePermission() {
    return resourcePermission;
  }

  public void setResourcePermission(ResourceRights resourcePermission) {
    this.resourcePermission = resourcePermission;
  }

  @ManyToOne
  private ResourceRights resourcePermission;
}
