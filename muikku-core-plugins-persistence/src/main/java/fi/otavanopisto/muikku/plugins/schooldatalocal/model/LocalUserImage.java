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

import jakarta.validation.constraints.NotEmpty;

@Entity
public class LocalUserImage {
  
  public Long getId() {
    return id;
  }
  
  public LocalUser getUser() {
		return user;
	}
  
  public void setUser(LocalUser user) {
		this.user = user;
	}

  public String getContentType() {
		return contentType;
	}
  
  public void setContentType(String contentType) {
		this.contentType = contentType;
	}
  
  public byte[] getContent() {
		return content;
	}
  
  public void setContent(byte[] content) {
		this.content = content;
	}

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private LocalUser user;
  
  @NotNull
  @Column(nullable = false)
  @NotEmpty
  private String contentType;
  
  @NotNull
  @Basic(optional = false)
  @Lob
  private byte[] content;
}