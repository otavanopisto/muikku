package fi.otavanopisto.muikku.plugins.workspace.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
public class WorkspaceEntityFile {

  public Long getId() {
    return id;
  }
  
  public String getContentType() {
    return contentType;
  }

  public void setContentType(String contentType) {
    this.contentType = contentType;
  }

  public Date getLastModified() {
    return lastModified;
  }

  public void setLastModified(Date lastModified) {
    this.lastModified = lastModified;
  }

  public Long getWorkspaceEntity() {
    return workspaceEntity;
  }

  public void setWorkspaceEntity(Long workspaceEntity) {
    this.workspaceEntity = workspaceEntity;
  }

  public String getFileIdentifier() {
    return fileIdentifier;
  }

  public void setFileIdentifier(String fileIdentifier) {
    this.fileIdentifier = fileIdentifier;
  }

  public String getDiskName() {
    return diskName;
  }

  public void setDiskName(String diskName) {
    this.diskName = diskName;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotNull
  @Column (name = "workspaceEntity_id", nullable = false)
  private Long workspaceEntity;
  
  @NotNull
  @Column (nullable=false)
  @NotEmpty
  private String fileIdentifier;

  @NotNull
  @Column (nullable=false)
  @NotEmpty
  private String diskName;

  @NotNull
  @Column (nullable=false)
  @NotEmpty
  private String contentType;
  
  @NotNull
  @Column (nullable=false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date lastModified;

}