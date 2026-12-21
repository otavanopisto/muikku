package fi.otavanopisto.muikku.plugins.workspace.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (
  uniqueConstraints = {
      @UniqueConstraint (columnNames = { "workspaceMaterial_id", "userEntityId" })
  },    
  indexes = {
      @Index ( columnList = "userEntityId" )
    }
)
public class WorkspaceMaterialReply  {

  public Long getId() {
    return id;
  }
  
  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }
  
  public Long getUserEntityId() {
    return userEntityId;
  }
  
  public WorkspaceMaterial getWorkspaceMaterial() {
    return workspaceMaterial;
  }
  
  public void setWorkspaceMaterial(WorkspaceMaterial workspaceMaterial) {
    this.workspaceMaterial = workspaceMaterial;
  }

  public Long getNumberOfTries() {
    return numberOfTries;
  }

  public void setNumberOfTries(Long numberOfTries) {
    this.numberOfTries = numberOfTries;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public Date getLastModified() {
    return lastModified;
  }

  public void setLastModified(Date lastModified) {
    this.lastModified = lastModified;
  }
  
  public Date getSubmitted() {
    return submitted;
  }
  
  public void setSubmitted(Date submitted) {
    this.submitted = submitted;
  }
  
  public Date getWithdrawn() {
    return withdrawn;
  }
  
  public void setWithdrawn(Date withdrawn) {
    this.withdrawn = withdrawn;
  }
  
  public WorkspaceMaterialReplyState getState() {
    return state;
  }
  
  public void setState(WorkspaceMaterialReplyState state) {
    this.state = state;
  }
  
  public void setLocked(boolean locked) {
    this.locked = locked;
  }
  
  public boolean getLocked() {
    return locked;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private WorkspaceMaterial workspaceMaterial;

  @NotNull
  @Column (nullable = false)
  private Long userEntityId;

  @NotNull
  @Column (nullable = false)
  private Long numberOfTries;
  
  @NotNull
  @Column (nullable = false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date created;
  
  @NotNull
  @Column (nullable = false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date lastModified;

  @Temporal (value=TemporalType.TIMESTAMP)
  private Date submitted;
  
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date withdrawn;
  
  @NotNull
  @Column (nullable = false)
  @Enumerated (EnumType.STRING)
  private WorkspaceMaterialReplyState state;

  @NotNull
  @Column(nullable = false)
  private boolean locked;
  
}
