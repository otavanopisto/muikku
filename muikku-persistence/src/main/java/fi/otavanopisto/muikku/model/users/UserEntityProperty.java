package fi.otavanopisto.muikku.model.users;

import org.hibernate.Length;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = { "userEntity_id", "propertyKey" })
  }
)
public class UserEntityProperty {
  
  public Long getId() {
    return id;
  }
  
  public UserEntity getUserEntity() {
    return userEntity;
  }
  
  public void setUserEntity(UserEntity userEntity) {
    this.userEntity = userEntity;
  }

  public String getKey() {
    return key;
  }
  
  public void setKey(String key) {
    this.key = key;
  }
  
  public String getValue() {
    return value;
  }
  
  public void setValue(String value) {
    this.value = value;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private UserEntity userEntity;
  
  @Column (name="propertyKey", nullable = false)
  @NotEmpty
  @NotNull
  private String key;

  @Basic(optional = false)
  @NotEmpty
  @NotNull
  @Lob
  private String value;
}