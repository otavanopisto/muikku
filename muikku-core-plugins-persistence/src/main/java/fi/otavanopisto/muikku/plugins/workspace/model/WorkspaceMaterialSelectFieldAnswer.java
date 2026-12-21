package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;

import fi.otavanopisto.muikku.plugins.material.model.QuerySelectFieldOption;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceMaterialSelectFieldAnswer extends WorkspaceMaterialFieldAnswer {
  
  public QuerySelectFieldOption getValue() {
    return value;
  }
  
  public void setValue(QuerySelectFieldOption value) {
    this.value = value;
  }
  
  @ManyToOne
  private QuerySelectFieldOption value;
}
