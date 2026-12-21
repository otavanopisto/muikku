package fi.otavanopisto.muikku.plugins.event.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(uniqueConstraints = { @UniqueConstraint(columnNames = { "muikkuEvent_id", "userEntityId" }) })
public class MuikkuEventParticipant {
  
  public MuikkuEventParticipant() {
  }

  public MuikkuEventParticipant(Long userEntityId) {
    this.userEntityId = userEntityId;
  }

  public Long getId() {
    return id;
  }

  public MuikkuEvent getEvent() {
    return muikkuEvent;
  }

  public void setEvent(MuikkuEvent muikkuEvent) {
    this.muikkuEvent = muikkuEvent;
  }

  public Long getUserEntityId() {
    return userEntityId;
  }

  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }

  public EventAttendance getAttendance() {
    return attendance;
  }

  public void setAttendance(EventAttendance attendance) {
    this.attendance = attendance;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @NotNull
  private MuikkuEvent muikkuEvent;

  @NotNull
  @Column(nullable = false)
  private Long userEntityId;

  @NotNull
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private EventAttendance attendance;

}
