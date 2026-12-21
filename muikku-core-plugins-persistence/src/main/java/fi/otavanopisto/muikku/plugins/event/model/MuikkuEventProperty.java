package fi.otavanopisto.muikku.plugins.event.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

@Entity
@Table
public class MuikkuEventProperty {
  
  public MuikkuEventProperty() {
  }

  public MuikkuEventProperty(Long userEntityId) {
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

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public Date getUpdated() {
    return updated;
  }

  public void setUpdated(Date updated) {
    this.updated = updated;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getValue() {
    return value;
  }

  public void setValue(String value) {
    this.value = value;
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
  @Temporal(value=TemporalType.TIMESTAMP)
  private Date created;
  
  @Column
  @Temporal(value=TemporalType.TIMESTAMP)
  private Date updated;
  
  @NotNull
  @Column
  private String name;
  
  @NotNull
  @Column
  private String value;

}
