package fi.otavanopisto.muikku.plugins.communicator.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.validation.constraints.NotNull;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class CommunicatorMessageRecipientUserGroup extends CommunicatorMessageRecipientGroup {

  public Long getUserGroupEntityId() {
    return userGroupEntityId;
  }

  public void setUserGroupEntityId(Long userGroupEntityId) {
    this.userGroupEntityId = userGroupEntityId;
  }

  @Column (nullable = false)
  @NotNull
  private Long userGroupEntityId;
}
