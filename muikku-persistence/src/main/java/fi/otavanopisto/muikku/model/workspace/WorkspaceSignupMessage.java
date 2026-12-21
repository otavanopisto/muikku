package fi.otavanopisto.muikku.model.workspace;

import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.muikku.model.users.UserGroupEntity;

@Entity
public class WorkspaceSignupMessage {

  public Long getId() {
    return id;
  }
  
  public WorkspaceEntity getWorkspaceEntity() {
    return workspaceEntity;
  }

  public void setWorkspaceEntity(WorkspaceEntity workspaceEntity) {
    this.workspaceEntity = workspaceEntity;
  }

  public String getCaption() {
    return caption;
  }

  public void setCaption(String caption) {
    this.caption = caption;
  }

  public String getContent() {
    return content;
  }

  public void setContent(String content) {
    this.content = content;
  }

  public boolean isEnabled() {
    return enabled;
  }

  public void setEnabled(boolean enabled) {
    this.enabled = enabled;
  }

  public List<UserGroupEntity> getUserGroupEntities() {
    return userGroupEntities;
  }

  public void setUserGroupEntities(List<UserGroupEntity> userGroupEntities) {
    this.userGroupEntities = userGroupEntities;
  }

  public boolean isDefaultMessage() {
    return defaultMessage;
  }

  public void setDefaultMessage(boolean defaultMessage) {
    this.defaultMessage = defaultMessage;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private WorkspaceEntity workspaceEntity;

  @OneToMany
  @JoinTable (name = "WorkspaceSignupMessageGroups", joinColumns = @JoinColumn(name = "workspaceSignupMessage_id"), inverseJoinColumns = @JoinColumn(name = "userGroupEntity_id"))
  private List<UserGroupEntity> userGroupEntities;

  @Column(nullable = false)
  private boolean defaultMessage;
  
  @Column(nullable = false)
  private boolean enabled;

  @NotNull
  @Column (nullable = false)
  private String caption;

  @NotNull
  @Column (nullable = false)
  @Lob
  private String content;
}
