package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.muikku.plugins.material.model.MaterialViewRestrict;

@Entity
@PrimaryKeyJoinColumn(name = "id")
public class WorkspaceFolder extends WorkspaceNode {

  @Transient
  public WorkspaceNodeType getType() {
    return WorkspaceNodeType.FOLDER;
  }

  public WorkspaceFolderType getFolderType() {
    return folderType;
  }

  public void setFolderType(WorkspaceFolderType folderType) {
    this.folderType = folderType;
  }

  public WorkspaceNode getDefaultMaterial() {
    return defaultMaterial;
  }

  public void setDefaultMaterial(WorkspaceNode defaultMaterial) {
    this.defaultMaterial = defaultMaterial;
  }

  public MaterialViewRestrict getViewRestrict() {
    return viewRestrict;
  }
  
  public void setViewRestrict(MaterialViewRestrict viewRestrict) {
    this.viewRestrict = viewRestrict;
  }
  
  @Override
  public boolean getExam() {
    return exam;
  }
  
  public void setExam(boolean exam) {
    this.exam = exam;
  }

  @NotNull
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private WorkspaceFolderType folderType;

  @ManyToOne
  private WorkspaceNode defaultMaterial;

  @Column (nullable = false)
  @Enumerated (EnumType.STRING)
  private MaterialViewRestrict viewRestrict;
  
  @NotNull
  @Column(nullable = false)
  private boolean exam;
}
