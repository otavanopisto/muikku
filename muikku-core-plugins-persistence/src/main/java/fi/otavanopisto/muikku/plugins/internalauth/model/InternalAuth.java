package fi.otavanopisto.muikku.plugins.internalauth.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
public class InternalAuth {
  
  public Long getId() {
    return id;
  }
  
  public String getPassword() {
		return password;
	}
  
  public void setPassword(String password) {
		this.password = password;
	}
  
  public Long getUserEntityId() {
		return userEntityId;
	}
  
  public void setUserEntityId(Long userEntityId) {
		this.userEntityId = userEntityId;
	}
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotNull
  @NotEmpty
  @Column (nullable = false)
  private String password;

  @NotNull
  @Column (nullable = false)
  private Long userEntityId;
}