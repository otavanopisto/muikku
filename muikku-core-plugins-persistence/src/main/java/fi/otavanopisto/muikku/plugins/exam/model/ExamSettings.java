package fi.otavanopisto.muikku.plugins.exam.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (uniqueConstraints = {@UniqueConstraint(columnNames = {"workspaceFolderId"})})
public class ExamSettings {

  public Long getId() {
    return id;
  }

  public Long getWorkspaceFolderId() {
    return workspaceFolderId;
  }

  public void setWorkspaceFolderId(Long examId) {
    this.workspaceFolderId = examId;
  }

  public String getSettings() {
    return settings;
  }

  public void setSettings(String settings) {
    this.settings = settings;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotNull
  @Column(nullable = false)
  private Long workspaceFolderId;

  @NotNull
  @Column(columnDefinition = "mediumtext", nullable = false)
  private String settings; // serialized ExamSettingsRestModel

}
