package fi.otavanopisto.muikku.plugins.material.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class QueryMultiSelectField extends QueryField {
  
  @Transient
  @Override
  public String getType() {
    return "application/vnd.muikku.field.multiselect";
  }
  
}
