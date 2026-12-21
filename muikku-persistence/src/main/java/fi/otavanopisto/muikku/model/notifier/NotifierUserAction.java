package fi.otavanopisto.muikku.model.notifier;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class NotifierUserAction {

  public Long getId() {
    return id;
  }

  public NotifierActionEntity getAction() {
    return action;
  }

  public void setAction(NotifierActionEntity action) {
    this.action = action;
  }

  public NotifierUserActionAllowance getAllowance() {
    return allowance;
  }

  public void setAllowance(NotifierUserActionAllowance allowance) {
    this.allowance = allowance;
  }

  public Long getUser() {
    return user;
  }

  public void setUser(Long user) {
    this.user = user;
  }

  public NotifierMethodEntity getMethod() {
    return method;
  }

  public void setMethod(NotifierMethodEntity method) {
    this.method = method;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private NotifierActionEntity action;

  @ManyToOne
  private NotifierMethodEntity method;

  private Long user;
  
  @Enumerated(EnumType.STRING)
  private NotifierUserActionAllowance allowance;
}
