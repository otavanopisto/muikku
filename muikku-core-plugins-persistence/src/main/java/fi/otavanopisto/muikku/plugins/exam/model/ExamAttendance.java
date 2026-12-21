package fi.otavanopisto.muikku.plugins.exam.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (uniqueConstraints = {@UniqueConstraint(columnNames = {"workspaceFolderId", "userEntityId"})})
public class ExamAttendance {

  public Long getId() {
    return id;
  }

  public Long getWorkspaceFolderId() {
    return workspaceFolderId;
  }

  public void setWorkspaceFolderId(Long examId) {
    this.workspaceFolderId = examId;
  }

  public Long getUserEntityId() {
    return userEntityId;
  }

  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }
  
  public Integer getExtraMinutes() {
    return extraMinutes;
  }

  public void setExtraMinutes(Integer extraMinutes) {
    this.extraMinutes = extraMinutes;
  }

  public Date getStarted() {
    return started;
  }

  public void setStarted(Date started) {
    this.started = started;
  }

  public Date getEnded() {
    return ended;
  }

  public void setEnded(Date ended) {
    this.ended = ended;
  }

  public String getWorkspaceMaterialIds() {
    return workspaceMaterialIds;
  }

  public void setWorkspaceMaterialIds(String workspaceMaterialIds) {
    this.workspaceMaterialIds = workspaceMaterialIds;
  }

  public boolean getArchived() {
    return archived;
  }

  public void setArchived(boolean archived) {
    this.archived = archived;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotNull
  @Column(nullable = false)
  private Long workspaceFolderId;

  @NotNull
  @Column(nullable = false)
  private Long userEntityId;
  
  @Column
  private Integer extraMinutes;

  @Column
  @Temporal(value = TemporalType.TIMESTAMP)
  private Date started;

  @Column
  @Temporal(value = TemporalType.TIMESTAMP)
  private Date ended;
  
  @Column(columnDefinition = "mediumtext")
  private String workspaceMaterialIds; // CDT of assignment ids randomly assigned for this user when they began the exam
  
  @NotNull
  @Column(nullable = false)
  private boolean archived;

}