package fi.otavanopisto.muikku.plugins.notes.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (
    indexes = {
      @Index ( columnList = "recipient" )
    }
  )

public class NoteReceiver {

  public Long getId() {
    return id;
  }

  public Note getNote() {
    return note;
  }

  public void setNote(Note note) {
    this.note = note;
  }

  public Long getRecipient() {
    return recipient;
  }

  public void setRecipient(Long recipient) {
    this.recipient = recipient;
  }

  public boolean getPinned() {
    return pinned;
  }

  public void setPinned(boolean pinned) {
    this.pinned = pinned;
  }

  public NoteStatus getStatus() {
    return status;
  }

  public void setStatus(NoteStatus status) {
    this.status = status;
  }

  public Long getRecipientGroup() {
    return recipientGroupId;
  }

  public void setRecipientGroup(Long recipientGroupId) {
    this.recipientGroupId = recipientGroupId;
  }

  public Long getWorkspaceId() {
    return workspaceId;
  }

  public void setWorkspaceId(Long workspaceId) {
    this.workspaceId = workspaceId;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private Note note;

  @Column(nullable = false)
  private boolean pinned;

  @NotNull
  @Column(nullable = false)
  private Long recipient;

  @NotNull
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private NoteStatus status;

  @Column
  private Long recipientGroupId;

  @Column
  private Long workspaceId;
}