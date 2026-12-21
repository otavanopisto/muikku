package fi.otavanopisto.muikku.plugins.material.model;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class QueryConnectFieldTerm extends QueryConnectFieldOption {

  public QueryConnectFieldCounterpart getCounterpart() {
    return counterpart;
  }
  
  public void setCounterpart(QueryConnectFieldCounterpart counterpart) {
    this.counterpart = counterpart;
  }

  @ManyToOne
  private QueryConnectFieldCounterpart counterpart; 
}
