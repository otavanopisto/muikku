package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;

@Entity
@Inheritance (strategy = InheritanceType.JOINED)
public class WorkspaceMaterialFieldAnswer {

  public Long getId() {
    return id;
  }
  
  public WorkspaceMaterialReply getReply() {
    return reply;
  }
  
  public void setReply(WorkspaceMaterialReply reply) {
    this.reply = reply;
  }
  
  public WorkspaceMaterialField getField() {
    return field;
  }
  
  public void setField(WorkspaceMaterialField field) {
    this.field = field;
  }
  
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private WorkspaceMaterialReply reply;

  @ManyToOne
  private WorkspaceMaterialField field;
  
}
