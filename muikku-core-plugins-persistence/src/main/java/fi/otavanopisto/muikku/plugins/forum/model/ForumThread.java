package fi.otavanopisto.muikku.plugins.forum.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.muikku.model.forum.LockForumThread;
import fi.otavanopisto.muikku.model.util.ResourceEntity;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class ForumThread extends ForumMessage implements ResourceEntity {

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public Boolean getSticky() {
    return sticky;
  }

  public void setSticky(Boolean sticky) {
    this.sticky = sticky;
  }

  public LockForumThread getLocked() {
    return locked;
  }

  public void setLocked(LockForumThread locked) {
    this.locked = locked;
  }

  public Long getLockBy() {
    return lockBy;
  }

  public void setLockBy(Long lockBy) {
    this.lockBy = lockBy;
  }

  public Date getLockDate() {
    return lockDate;
  }

  public void setLockDate(Date lockDate) {
    this.lockDate = lockDate;
  }

  public Date getUpdated() {
    return updated;
  }

  public void setUpdated(Date updated) {
    this.updated = updated;
  }

  private String title;
  
  @NotNull
  @Column(nullable = false)
  private Boolean sticky = Boolean.FALSE;

  @Enumerated(EnumType.STRING)
  @Column
  private LockForumThread locked;
  
  @Column
  private Long lockBy;
  
  @Column
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date lockDate;
  
  @NotNull
  @Column (nullable=false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date updated;
}
