package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceMaterial extends WorkspaceNode {

  public Long getMaterialId() {
    return materialId;
  }
  
  public void setMaterialId(Long materialId) {
    this.materialId = materialId;
  }

  @Transient
  public WorkspaceNodeType getType() {
    return WorkspaceNodeType.MATERIAL;
  }
  
  @Transient
  public boolean isExamAssignment() {
    return getParent() != null && getParent() instanceof WorkspaceFolder && ((WorkspaceFolder) getParent()).getExam();
  }
  
  @Transient
  public boolean isAssignment() {
    return assignmentType == WorkspaceMaterialAssignmentType.EVALUATED || assignmentType == WorkspaceMaterialAssignmentType.EXERCISE;
  }

  public WorkspaceMaterialAssignmentType getAssignmentType() {
    return assignmentType;
  }

  public void setAssignmentType(WorkspaceMaterialAssignmentType assignmentType) {
    this.assignmentType = assignmentType;
  }
  
  public WorkspaceMaterialCorrectAnswersDisplay getCorrectAnswers() {
    return correctAnswers;
  }

  public void setCorrectAnswers(WorkspaceMaterialCorrectAnswersDisplay correctAnswers) {
    this.correctAnswers = correctAnswers;
  }
  
  public Double getMaxPoints() {
    return maxPoints;
  }

  public void setMaxPoints(Double maxPoints) {
    this.maxPoints = maxPoints;
  }
  
  public WorkspaceMaterialAI getAi() {
    return ai;
  }
  
  public void setAi(WorkspaceMaterialAI ai) {
    this.ai = ai;
  }

  public String getExtraInfo() {
    return extraInfo;
  }

  public void setExtraInfo(String extraInfo) {
    this.extraInfo = extraInfo;
  }

  @NotNull
  @Column(nullable = false)
  private Long materialId;
  
  @Enumerated (EnumType.STRING)
  private WorkspaceMaterialAssignmentType assignmentType;
  
  @Enumerated (EnumType.STRING)
  private WorkspaceMaterialCorrectAnswersDisplay correctAnswers;

  @Column
  private Double maxPoints;
  
  @Enumerated (EnumType.STRING)
  private WorkspaceMaterialAI ai;
  
  @Column
  private String extraInfo;
}
