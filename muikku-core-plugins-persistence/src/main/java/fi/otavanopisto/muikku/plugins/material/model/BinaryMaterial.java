package fi.otavanopisto.muikku.plugins.material.model;

import org.hibernate.Length;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class BinaryMaterial extends Material {
	
	public byte[] getContent() {
		return content;
	}
	
	public void setContent(byte[] content) {
		this.content = content;
	}
	
	public String getContentType() {
		return contentType;
	}
	
	public void setContentType(String contentType) {
		this.contentType = contentType;
	}
	
	@Override
	@Transient
	public String getType() {
	  return "binary";
	}

  @NotNull
  @Basic(optional = false)
  @Lob
  private byte[] content;
  
  @NotNull
  @NotEmpty
  @Column (nullable = false)
  private String contentType;
}
