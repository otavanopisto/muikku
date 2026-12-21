package fi.otavanopisto.muikku.plugins.material.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class QueryConnectFieldCounterpart extends QueryConnectFieldOption {

}
