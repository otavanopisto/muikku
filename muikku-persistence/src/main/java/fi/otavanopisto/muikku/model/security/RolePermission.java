package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;

import fi.otavanopisto.muikku.model.users.RoleEntity;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class RolePermission {

  /**
   * Returns internal unique id
   * 
   * @return Internal unique id
   */
  public Long getId() {
    return id;
  }

  public RoleEntity getRole() {
    return role;
  }
  
  public void setRole(RoleEntity role) {
    this.role = role;
  }

  public Permission getPermission() {
    return permission;
  }

  public void setPermission(Permission permission) {
    this.permission = permission;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private Permission permission;
  
  @ManyToOne
  private RoleEntity role;
}
