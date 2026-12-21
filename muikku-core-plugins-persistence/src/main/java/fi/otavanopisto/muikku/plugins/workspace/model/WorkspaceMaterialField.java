package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import fi.otavanopisto.muikku.plugins.material.model.QueryField;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = { "queryField_id", "workspaceMaterial_id" })
  }    
)
public class WorkspaceMaterialField {

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public QueryField getQueryField() {
    return queryField;
  }

  public void setQueryField(QueryField queryField) {
    this.queryField = queryField;
  }

  public WorkspaceMaterial getWorkspaceMaterial() {
    return workspaceMaterial;
  }
  
  public void setWorkspaceMaterial(WorkspaceMaterial workspaceMaterial) {
    this.workspaceMaterial = workspaceMaterial;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private QueryField queryField;
  
  @ManyToOne
  private WorkspaceMaterial workspaceMaterial;
  
}
