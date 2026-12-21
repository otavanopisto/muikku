package fi.otavanopisto.muikku.plugins.communicator.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class CommunicatorMessageIdLabel {

  public Long getId() {
    return id;
  }

  public Long getUserEntity() {
    return userEntity;
  }

  public void setUserEntity(Long userEntity) {
    this.userEntity = userEntity;
  }

  public CommunicatorMessageId getCommunicatorMessageId() {
    return communicatorMessageId;
  }

  public void setCommunicatorMessageId(CommunicatorMessageId communicatorMessageId) {
    this.communicatorMessageId = communicatorMessageId;
  }

  public CommunicatorLabel getLabel() {
    return label;
  }

  public void setLabel(CommunicatorLabel label) {
    this.label = label;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @Column (name = "userEntity_id")
  private Long userEntity;

  @ManyToOne
  private CommunicatorMessageId communicatorMessageId;
  
  @ManyToOne
  private CommunicatorLabel label;
}
