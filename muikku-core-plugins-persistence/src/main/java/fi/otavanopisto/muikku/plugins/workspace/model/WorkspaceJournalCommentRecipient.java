package fi.otavanopisto.muikku.plugins.workspace.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(uniqueConstraints = {
    @UniqueConstraint( columnNames = {"userEntityId", "comment_id"} )
  })

public class WorkspaceJournalCommentRecipient {

  public Long getId() {
    return id;
  }

  public Long getUserEntityId() {
    return userEntityId;
  }

  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }

  public WorkspaceJournalComment getComment() {
    return comment;
  }

  public void setComment(WorkspaceJournalComment comment) {
    this.comment = comment;
  }

  public Date getReadDate() {
    return readDate;
  }

  public void setReadDate(Date readDate) {
    this.readDate = readDate;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column (nullable=false)
  @NotNull
  private Long userEntityId;
  
  @ManyToOne(optional=false)
  @NotNull
  private WorkspaceJournalComment comment;
  
  @Column
  @Temporal (value = TemporalType.TIMESTAMP)
  private Date readDate;
}
