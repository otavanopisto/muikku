package fi.otavanopisto.muikku.plugins.schooldatalocal.model;

import org.hibernate.Length;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotNull;

@Entity
public class LocalUserProperty {
  
  public Long getId() {
    return id;
  }
  
  public LocalUserPropertyKey getKey() {
		return key;
	}
  
  public void setKey(LocalUserPropertyKey key) {
		this.key = key;
	}
  
  public LocalUser getUser() {
		return user;
	}
  
  public void setUser(LocalUser user) {
		this.user = user;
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
  private LocalUser user;
  
  @ManyToOne
  private LocalUserPropertyKey key;
  
  @NotNull
  @Basic(optional = false)
  @Lob
  private String value;
}