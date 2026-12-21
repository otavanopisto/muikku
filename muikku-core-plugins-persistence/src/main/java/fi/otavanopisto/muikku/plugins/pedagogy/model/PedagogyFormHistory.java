package fi.otavanopisto.muikku.plugins.pedagogy.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

@Entity
public class PedagogyFormHistory {

  public Long getId() {
    return id;
  }

  public PedagogyForm getForm() {
    return form;
  }

  public void setForm(PedagogyForm form) {
    this.form = form;
  }

  public String getFields() {
    return fields;
  }

  public void setFields(String fields) {
    this.fields = fields;
  }

  public String getDetails() {
    return details;
  }

  public void setDetails(String details) {
    this.details = details;
  }

  public Long getCreator() {
    return creator;
  }

  public void setCreator(Long creator) {
    this.creator = creator;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }
  
  public PedagogyFormHistoryType getType() {
    return type;
  }

  public void setType(PedagogyFormHistoryType type) {
    this.type = type;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private PedagogyForm form;
  
  @Lob
  private String fields;

  @Lob
  private String details;

  @NotNull
  @Column (nullable=false)
  private Long creator;

  @NotNull
  @Column (updatable=false, nullable=false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date created;
  
  @Enumerated (EnumType.STRING)
  @Column (nullable = false)
  private PedagogyFormHistoryType type;

}
