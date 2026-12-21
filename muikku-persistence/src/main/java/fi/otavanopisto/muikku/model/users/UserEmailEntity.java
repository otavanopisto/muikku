package fi.otavanopisto.muikku.model.users;

import jakarta.persistence.Cacheable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.security.ContextReference;

@Entity
@Cacheable
@Cache (usage = CacheConcurrencyStrategy.TRANSACTIONAL)
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = {"userSchoolDataIdentifier_id", "address"})
  }
)
public class UserEmailEntity implements ContextReference {

  /**
   * Returns the identifier of this entity.
   * 
   * @return The identifier of this entity
   */
  public Long getId() {
    return id;
  }
  
  public UserSchoolDataIdentifier getUserSchoolDataIdentifier() {
    return userSchoolDataIdentifier;
  }

  public void setUserSchoolDataIdentifier(UserSchoolDataIdentifier userSchoolDataIdentifier) {
    this.userSchoolDataIdentifier = userSchoolDataIdentifier;
  }
  
  /**
   * Returns the email address of this entity.
   * 
   * @return The email address of this entity.
   */
  public String getAddress() {
    return address;
  }

  /**
   * Sets the email address of this entity.
   * 
   * @param address The email address of this entity
   */
  public void setAddress(String address) {
    this.address = address;
  }

  public Boolean getDefaultAddress() {
    return defaultAddress;
  }

  public void setDefaultAddress(Boolean defaultAddress) {
    this.defaultAddress = defaultAddress;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private UserSchoolDataIdentifier userSchoolDataIdentifier;

  @NotNull
  @Column(nullable = false)
  @NotEmpty
  @Email
  private String address;
  
  @NotNull
  @Column(nullable = false)
  private Boolean defaultAddress;

}
