package fi.otavanopisto.muikku.plugins.activitylog.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

@Entity
public class ActivityLog {
  
  public Long getId() {
    return id;
  }
  
  public Long getUserEntityId() {
    return userEntityId;
  }
  
  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }
  
  public ActivityLogType getActivityLogType() {
    return type;
  }
  
  public void setActivityLogType(ActivityLogType type) {
    this.type = type;
  }
  
  public Date getTimestamp() {
    return timestamp;
  }
  
  public void setTimestamp(Date timestamp) {
    this.timestamp = timestamp;
  }
  
  public Long getWorkspaceEntityId() {
    return workspaceEntityId;
  }
  
  public void setWorkspaceEntityId(Long workspaceEntityId) {
    this.workspaceEntityId = workspaceEntityId;
  }
  
  public Long getContextId() {
    return contextId;
  }
  
  public void setContextId(Long contextId) {
    this.contextId = contextId;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotNull
  @Column (nullable = false)
  private Long userEntityId;
  
  @NotNull
  @Column (nullable = false)
  @Convert(converter = ActivityLogTypeConverter.class)
  private ActivityLogType type;
  
  @NotNull
  @Column (nullable = false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date timestamp;
  
  @Column
  private Long workspaceEntityId;
  
  @Column
  private Long contextId;
}