package fi.otavanopisto.muikku.plugins.matriculation.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;

@Entity
@Table(
    uniqueConstraints = @UniqueConstraint(columnNames = {"examId", "userIdentifier"})
)
public class SavedMatriculationEnrollment {

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getSavedEnrollmentJson() {
    return savedEnrollmentJson;
  }

  public void setSavedEnrollmentJson(String savedEnrollmentJson) {
    this.savedEnrollmentJson = savedEnrollmentJson;
  }
  
  public SchoolDataIdentifier getUserIdentifier() {
    return SchoolDataIdentifier.fromId(userIdentifier);
  }

  public void setUserIdentifier(SchoolDataIdentifier userIdentifier) {
    this.userIdentifier = userIdentifier.toId();
  }

  public Long getExamId() {
    return examId;
  }

  public void setExamId(Long examId) {
    this.examId = examId;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private Long examId;
  
  @NotNull
  @NotEmpty
  @Column(nullable = false)
  private String userIdentifier;
  
  @Lob
  private String savedEnrollmentJson;
}
