package fi.otavanopisto.muikku.plugins.friends;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotNull;

@Entity
public class Friend {

  public Long getId() {
    return id;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public Long getUserA() {
    return userA;
  }

  public void setUserA(Long userA) {
    this.userA = userA;
  }

  public Long getUserB() {
    return userB;
  }

  public void setUserB(Long userB) {
    this.userB = userB;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column (name = "usera_id")
  private Long userA;
  
  @Column (name = "userb_id")
  private Long userB;
  
  @NotNull
  @Column (updatable=false, nullable=false)
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date created;
  
}
