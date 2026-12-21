package fi.otavanopisto.muikku.plugins.workspace.model;

import jakarta.persistence.Cacheable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PersistenceException;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.model.workspace.WorkspaceLanguage;

@Entity
@Inheritance (strategy = InheritanceType.JOINED)
@Cacheable
@Cache (usage = CacheConcurrencyStrategy.TRANSACTIONAL)
public class WorkspaceNode {
	
  public Long getId() {
    return id;
  }

  public void setUrlName(String urlName) {
    this.urlName = urlName;
  }

  public String getUrlName() {
    return urlName;
  }

  public WorkspaceNode getParent() {
    return parent;
  }

  public void setParent(WorkspaceNode parent) {
    this.parent = parent;
  }

  @Transient
  public WorkspaceNodeType getType() {
    throw new PersistenceException("Not implemented");
  }
  
  @Transient
  public String getPath() {
    if (getParent() != null) {
      StringBuilder result = new StringBuilder();
      String parentPath = getParent().getPath();

      if ((parentPath != null) && (!"".equals(parentPath.trim()))) {
        result.append(getParent().getPath());
        result.append('/');
      }

      result.append(getUrlName());
      return result.toString();
    } else {
      return getUrlName();
    }
  }

  public Integer getOrderNumber() {
    return orderNumber;
  }

  public void setOrderNumber(Integer orderNumber) {
    this.orderNumber = orderNumber;
  }

  public Boolean getHidden() {
    return hidden;
  }

  public void setHidden(Boolean hidden) {
    this.hidden = hidden;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }
  
  public WorkspaceLanguage getLanguage() {
    return language;
  }
  
  public void setLanguage(WorkspaceLanguage language) {
    this.language = language;
  }

  @Transient
  public boolean getExam() {
    return false;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotEmpty
  @NotNull
  @Column (nullable = false)
  private String urlName;

  @NotEmpty
  @NotNull
  @Column (nullable = false)
  private String title;
  
  @ManyToOne
  private WorkspaceNode parent;
  
  @NotNull
  @Column (nullable = false)
  private Integer orderNumber;
  
  @NotNull
  @Column (nullable = false)
  private Boolean hidden;
  
  @Column
  @Enumerated (EnumType.STRING)
  private WorkspaceLanguage language;

}
