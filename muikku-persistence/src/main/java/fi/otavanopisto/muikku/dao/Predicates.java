package fi.otavanopisto.muikku.dao;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.criteria.Predicate;

public class Predicates {

  public static Predicates newInstance() {
    return new Predicates();
  }
  
  public Predicates add(Predicate predicate) {
    predicates.add(predicate);
    return this;
  }
  
  public Predicate[] array() {
    return predicates.toArray(new Predicate[0]);
  }
  
  private List<Predicate> predicates = new ArrayList<>();
}
