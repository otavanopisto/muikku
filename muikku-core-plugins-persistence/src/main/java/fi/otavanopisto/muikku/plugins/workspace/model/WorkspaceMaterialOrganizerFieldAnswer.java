package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WorkspaceMaterialOrganizerFieldAnswer extends WorkspaceMaterialFieldAnswer {

  public String getValue() {
    return value;
  }
  
  public void setValue(String value) {
    this.value = value;
  }
  
  @Lob
  private String value;
}
