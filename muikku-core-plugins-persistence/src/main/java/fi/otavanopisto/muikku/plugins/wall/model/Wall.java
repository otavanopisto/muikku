package fi.otavanopisto.muikku.plugins.wall.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Transient;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class Wall {

  public Long getId() {
    return id;
  }

  @Transient
  public WallType getWallType() {
    return null;
  }
  
  @Transient
  public String getTypeId() {
    return null;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
}
