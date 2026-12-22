package fi.otavanopisto.muikku.plugins.communicator.model;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Lob;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

import org.hibernate.Length;

import fi.otavanopisto.security.ContextReference;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class CommunicatorMessageSignature implements ContextReference {

  public Long getId() {
    return id;
  }
  
  public Long getUser() {
    return user;
  }

  public void setUser(Long user) {
    this.user = user;
  }

  public String getSignature() {
    return signature;
  }

  public void setSignature(String signature) {
    this.signature = signature;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @Column (name = "user_id")
  private Long user;
  
  @NotNull
  @NotEmpty
  @Column (nullable = false)
  private String name;

  @NotNull
  @NotEmpty
  @Basic(optional = false)
  @Lob
  private String signature;
}
