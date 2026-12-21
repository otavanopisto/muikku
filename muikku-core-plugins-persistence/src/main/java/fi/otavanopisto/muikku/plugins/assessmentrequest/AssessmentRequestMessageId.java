package fi.otavanopisto.muikku.plugins.assessmentrequest;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class AssessmentRequestMessageId {

  public Long getId() {
    return id;
  }
  
  public Long getCommunicatorMessageId() {
    return communicatorMessageId;
  }

  public void setCommunicatorMessageId(Long communicatorMessageId) {
    this.communicatorMessageId = communicatorMessageId;
  }

  public Long getWorkspaceUserId() {
    return workspaceUserId;
  }

  public void setWorkspaceUserId(Long workspaceUserId) {
    this.workspaceUserId = workspaceUserId;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  private Long workspaceUserId;
  
  private Long communicatorMessageId;
}
