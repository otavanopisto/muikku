package fi.otavanopisto.muikku.plugins.workspace.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

@Entity
public class WorkspaceJournalComment {

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }
   
  public Boolean getArchived() {
    return archived;
  }

  public String getComment() {
    return comment;
  }

  public void setComment(String comment) {
    this.comment = comment;
  }

  public Long getCreator() {
    return creator;
  }

  public void setCreator(Long creator) {
    this.creator = creator;
  }

  public WorkspaceJournalComment getParent() {
    return parent;
  }

  public void setParent(WorkspaceJournalComment parent) {
    this.parent = parent;
  }

  public WorkspaceJournalEntry getJournalEntry() {
    return journalEntry;
  }

  public void setJournalEntry(WorkspaceJournalEntry journalEntry) {
    this.journalEntry = journalEntry;
  }
  
  @Transient
  public int getDepth() {
    return parent == null ? 0 : parent.getDepth() + 1;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private WorkspaceJournalEntry journalEntry;
  
  @ManyToOne
  private WorkspaceJournalComment parent;
  
  @Column (name = "creator_id")
  private Long creator;
  
  @Lob
  private String comment;
  
  @NotNull
  @Column (nullable=false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date created;

  @Column (nullable=false)
  private Boolean archived;

}
