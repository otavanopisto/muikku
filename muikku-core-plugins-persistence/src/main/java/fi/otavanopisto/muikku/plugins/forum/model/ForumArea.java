package fi.otavanopisto.muikku.plugins.forum.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Version;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.model.util.ArchivableEntity;
import fi.otavanopisto.muikku.model.util.OwnedEntity;
import fi.otavanopisto.muikku.model.util.ResourceEntity;

@Entity
@Inheritance(strategy=InheritanceType.JOINED)
public class ForumArea implements ResourceEntity, OwnedEntity, ArchivableEntity {

  public Long getId() {
    return id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public Boolean getArchived() {
    return archived;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }

  public Long getRights() {
    return rights;
  }

  public void setRights(Long rights) {
    this.rights = rights;
  }

  public Long getOwner() {
    return owner;
  }

  public void setOwner(Long owner) {
    this.owner = owner;
  }

  public ForumAreaGroup getGroup() {
    return group;
  }

  public void setGroup(ForumAreaGroup group) {
    this.group = group;
  }

  public Long getVersion() {
    return version;
  }

  public void setVersion(Long version) {
    this.version = version;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @NotEmpty
  private String name;

  @Column(length = 4096)
  private String description;
  
  @ManyToOne
  private ForumAreaGroup group;
  
  @Column (name = "rights_id")
  private Long rights;
  
  @NotNull
  @Column(nullable = false)
  private Boolean archived;
  
  @Column (name = "owner_id")
  private Long owner;
  
  @Version
  @Column(nullable = false)
  private Long version;
}
