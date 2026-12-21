package fi.otavanopisto.muikku.plugins.communicator.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.validation.constraints.NotNull;

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
public class CommunicatorLabel {

  public Long getId() {
    return id;
  }
  
  public String getName() {
    return null;
  }
  
  public Long getColor() {
  	return color;
  }

  public void setColor(Long color) {
  	this.color = color;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @NotNull
  @Column(nullable = false)
  private Long color;
}
