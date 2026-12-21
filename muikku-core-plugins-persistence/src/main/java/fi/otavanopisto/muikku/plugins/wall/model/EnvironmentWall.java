package fi.otavanopisto.muikku.plugins.wall.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class EnvironmentWall extends Wall {

  @Override
  @Transient
  public WallType getWallType() {
    return WallType.ENVIRONMENT;
  }
}
