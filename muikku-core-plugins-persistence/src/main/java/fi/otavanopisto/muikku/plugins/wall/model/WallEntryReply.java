package fi.otavanopisto.muikku.plugins.wall.model;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class WallEntryReply extends AbstractWallEntry {

  public WallEntry getWallEntry() {
    return wallEntry;
  }

  public void setWallEntry(WallEntry wallEntry) {
    this.wallEntry = wallEntry;
  }

  @ManyToOne
  private WallEntry wallEntry;
}
