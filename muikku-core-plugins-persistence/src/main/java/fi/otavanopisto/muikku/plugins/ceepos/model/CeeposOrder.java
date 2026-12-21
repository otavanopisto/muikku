package fi.otavanopisto.muikku.plugins.ceepos.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.model.util.ArchivableEntity;

@Entity
@Inheritance (strategy = InheritanceType.JOINED)
public class CeeposOrder implements ArchivableEntity {

  public Long getId() {
    return id;
  }

  public String getUserIdentifier() {
    return userIdentifier;
  }

  public void setUserIdentifier(String userIdentifier) {
    this.userIdentifier = userIdentifier;
  }

  public String getCeeposOrderNumber() {
    return ceeposOrderNumber;
  }

  public void setCeeposOrderNumber(String ceeposOrderNumber) {
    this.ceeposOrderNumber = ceeposOrderNumber;
  }

  public CeeposOrderState getState() {
    return state;
  }

  public void setState(CeeposOrderState state) {
    this.state = state;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public Date getLastModified() {
    return lastModified;
  }

  public void setLastModified(Date lastModified) {
    this.lastModified = lastModified;
  }

  public Boolean getArchived() {
    return archived;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }

  public Long getCreatorId() {
    return creatorId;
  }

  public void setCreatorId(Long creatorId) {
    this.creatorId = creatorId;
  }

  public Long getLastModifierId() {
    return lastModifierId;
  }

  public void setLastModifierId(Long lastModifierId) {
    this.lastModifierId = lastModifierId;
  }

  public String getProductDescription() {
    return productDescription;
  }

  public void setProductDescription(String productDescription) {
    this.productDescription = productDescription;
  }

  public Integer getProductPrice() {
    return productPrice;
  }

  public void setProductPrice(Integer productPrice) {
    this.productPrice = productPrice;
  }

  public String getProductCode() {
    return productCode;
  }

  public void setProductCode(String productCode) {
    this.productCode = productCode;
  }

  public Long getProductId() {
    return productId;
  }

  public void setProductId(Long productId) {
    this.productId = productId;
  }

  public Date getPaid() {
    return paid;
  }

  public void setPaid(Date paid) {
    this.paid = paid;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String userIdentifier;
  
  @Column
  private String ceeposOrderNumber;

  @NotNull
  @Column(nullable = false)
  private Long productId;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String productCode;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String productDescription;

  @NotNull
  @Column(nullable = false)
  private Integer productPrice;

  @NotNull
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private CeeposOrderState state;

  @Column
  @Temporal(value = TemporalType.TIMESTAMP)
  private Date paid;

  @NotNull
  @Column(nullable = false)
  @Temporal(value = TemporalType.TIMESTAMP)
  private Date created;

  @NotNull
  @Column(nullable = false)
  private Long creatorId;

  @NotNull
  @Column(nullable = false)
  @Temporal(value = TemporalType.TIMESTAMP)
  private Date lastModified;

  @NotNull
  @Column(nullable = false)
  private Long lastModifierId;

  @NotNull
  @Column(nullable = false)
  private Boolean archived;

}