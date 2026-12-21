package fi.otavanopisto.muikku.plugins.ceepos.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.validation.constraints.NotNull;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class CeeposAssessmentRequestOrder extends CeeposOrder {
  
  public Long getWorkspaceEntityId() {
    return workspaceEntityId;
  }

  public void setWorkspaceEntityId(Long workspaceEntityId) {
    this.workspaceEntityId = workspaceEntityId;
  }

  public String getRequestText() {
    return requestText;
  }

  public void setRequestText(String requestText) {
    this.requestText = requestText;
  }

  @NotNull
  @Column(nullable = false)
  private Long workspaceEntityId;

  @Column(columnDefinition = "mediumtext")
  private String requestText;
  
}
