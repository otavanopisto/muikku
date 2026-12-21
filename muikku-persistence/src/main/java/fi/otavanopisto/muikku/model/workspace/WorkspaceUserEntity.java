package fi.otavanopisto.muikku.model.workspace;

import jakarta.persistence.Cacheable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.model.users.UserSchoolDataIdentifier;
import fi.otavanopisto.muikku.model.util.ArchivableEntity;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = {"userSchoolDataIdentifier_id", "workspaceEntity_id"})
  }    
)
@Cacheable
@Cache (usage = CacheConcurrencyStrategy.TRANSACTIONAL)
public class WorkspaceUserEntity implements ArchivableEntity {

  public Long getId() {
    return id;
  }
  
  public String getIdentifier() {
    return identifier;
  }
  
  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public WorkspaceEntity getWorkspaceEntity() {
    return workspaceEntity;
  }

  public void setWorkspaceEntity(WorkspaceEntity workspaceEntity) {
    this.workspaceEntity = workspaceEntity;
  }
  
  public UserSchoolDataIdentifier getUserSchoolDataIdentifier() {
    return userSchoolDataIdentifier;
  }
  
  public void setUserSchoolDataIdentifier(UserSchoolDataIdentifier userSchoolDataIdentifier) {
    this.userSchoolDataIdentifier = userSchoolDataIdentifier;
  }

  public WorkspaceRoleEntity getWorkspaceUserRole() {
    return workspaceUserRole;
  }

  public void setWorkspaceUserRole(WorkspaceRoleEntity workspaceUserRole) {
    this.workspaceUserRole = workspaceUserRole;
  }
  
  public Boolean getArchived() {
    return archived;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }

  public Boolean getActive() {
    return active;
  }

  public void setActive(Boolean active) {
    this.active = active;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String identifier;

  @ManyToOne
  private WorkspaceEntity workspaceEntity;
  
  @ManyToOne
  private UserSchoolDataIdentifier userSchoolDataIdentifier;
  
  @ManyToOne
  private WorkspaceRoleEntity workspaceUserRole;

  @NotNull
  @Column(nullable = false)
  private Boolean active;

  @NotNull
  @Column(nullable = false)
  private Boolean archived;
}
