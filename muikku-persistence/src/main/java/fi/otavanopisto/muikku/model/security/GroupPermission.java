package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;

import fi.otavanopisto.muikku.model.users.UserGroupEntity;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class GroupPermission {

  /**
   * Returns internal unique id
   * 
   * @return Internal unique id
   */
  public Long getId() {
    return id;
  }

  public Permission getPermission() {
    return permission;
  }

  public void setPermission(Permission permission) {
    this.permission = permission;
  }

  public UserGroupEntity getUserGroup() {
    return userGroup;
  }

  public void setUserGroup(UserGroupEntity userGroup) {
    this.userGroup = userGroup;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private Permission permission;
  
  @ManyToOne
  private UserGroupEntity userGroup;
}
