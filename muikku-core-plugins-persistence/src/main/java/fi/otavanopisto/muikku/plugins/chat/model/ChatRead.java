package fi.otavanopisto.muikku.plugins.chat.model;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = { "sourceUserEntityId", "targetIdentifier" } )   
  }    
)
public class ChatRead {

  public Long getId() {
    return id;
  }

  public Long getSourceUserEntityId() {
    return sourceUserEntityId;
  }

  public void setSourceUserEntityId(Long sourceUserEntityId) {
    this.sourceUserEntityId = sourceUserEntityId;
  }

  public Date getLastRead() {
    return lastRead;
  }

  public void setLastRead(Date lastRead) {
    this.lastRead = lastRead;
  }

  public String getTargetIdentifier() {
    return targetIdentifier;
  }

  public void setTargetIdentifier(String targetIdentifier) {
    this.targetIdentifier = targetIdentifier;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotNull
  @Column(nullable = false)
  private Long sourceUserEntityId;

  @NotNull
  @NotEmpty
  @Column(nullable = false)
  private String targetIdentifier;
  
  @NotNull
  @Column(nullable = false)
  private Date lastRead;

}
