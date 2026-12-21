package fi.otavanopisto.muikku.plugins.workspace.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (
  indexes = {
    @Index ( columnList = "workspaceMaterialFieldId, userEntityId" )
  }
)
public class WorkspaceMaterialFieldAnswerSnapshot {

  public Long getId() {
    return id;
  }

  public Long getWorkspaceMaterialFieldId() {
    return workspaceMaterialFieldId;
  }

  public void setWorkspaceMaterialFieldId(Long workspaceMaterialFieldId) {
    this.workspaceMaterialFieldId = workspaceMaterialFieldId;
  }

  public Long getUserEntityId() {
    return userEntityId;
  }

  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }

  public Date getDate() {
    return date;
  }

  public void setDate(Date date) {
    this.date = date;
  }

  public String getValue() {
    return value;
  }

  public void setValue(String value) {
    this.value = value;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotNull
  @Column (nullable = false)
  private Long workspaceMaterialFieldId;
  
  @NotNull
  @Column (nullable = false)
  private Long userEntityId;
  
  @NotNull
  @Column (nullable = false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date date;
  
  @Lob
  private String value;

}