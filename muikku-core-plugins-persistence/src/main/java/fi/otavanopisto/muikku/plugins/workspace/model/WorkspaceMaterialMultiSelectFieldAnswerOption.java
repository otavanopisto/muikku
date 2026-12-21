package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import fi.otavanopisto.muikku.plugins.material.model.QueryMultiSelectFieldOption;

@Entity
public class WorkspaceMaterialMultiSelectFieldAnswerOption {
  
  public Long getId() {
    return id;
  }
  
  public WorkspaceMaterialMultiSelectFieldAnswer getFieldAnswer() {
    return fieldAnswer;
  }
  
  public void setFieldAnswer(WorkspaceMaterialMultiSelectFieldAnswer fieldAnswer) {
    this.fieldAnswer = fieldAnswer;
  }
  
  public QueryMultiSelectFieldOption getOption() {
    return option;
  }
  
  public void setOption(QueryMultiSelectFieldOption option) {
    this.option = option;
  }
 
  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @ManyToOne
  private WorkspaceMaterialMultiSelectFieldAnswer fieldAnswer;
  
  @ManyToOne
  private QueryMultiSelectFieldOption option;  
}
