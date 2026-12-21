package fi.otavanopisto.muikku.plugins.material.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PersistenceException;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class QueryField {
	
	public Long getId() {
		return id;
	}
	
	public String getName() {
    return name;
  }
	
	public void setName(String name) {
    this.name = name;
  }
	
	public Material getMaterial() {
    return material;
  }
	
	public void setMaterial(Material material) {
    this.material = material;
  }
  
  @Transient
  public String getType() {
    throw new PersistenceException("type not found");
  }
	
	@Id
	@GeneratedValue (strategy = GenerationType.IDENTITY)
	private Long id;
	
  @NotEmpty
  @NotNull
  @Column (nullable = false)
	private String name;
  
  @ManyToOne
  private Material material;

}
