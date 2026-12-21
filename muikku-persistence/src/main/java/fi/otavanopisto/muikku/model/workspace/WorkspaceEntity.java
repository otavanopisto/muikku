package fi.otavanopisto.muikku.model.workspace;

import jakarta.persistence.Cacheable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotNull;

import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import jakarta.validation.constraints.NotEmpty;

import fi.otavanopisto.muikku.model.base.SchoolDataSource;
import fi.otavanopisto.muikku.model.users.OrganizationEntity;
import fi.otavanopisto.muikku.model.util.ArchivableEntity;
import fi.otavanopisto.muikku.model.util.OrganizationalEntity;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;
import fi.otavanopisto.security.ContextReference;

@Entity
@Cacheable
@Cache (usage = CacheConcurrencyStrategy.TRANSACTIONAL)
public class WorkspaceEntity implements ArchivableEntity, OrganizationalEntity, ContextReference {
  
  public Long getId() {
    return id;
  }
  
  @Transient
  public SchoolDataIdentifier schoolDataIdentifier() {
    return new SchoolDataIdentifier(getIdentifier(), getDataSource().getIdentifier());
  }
  
  public String getIdentifier() {
    return identifier;
  }
  
  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public SchoolDataSource getDataSource() {
    return dataSource;
  }

  public void setDataSource(SchoolDataSource dataSource) {
    this.dataSource = dataSource;
  }
  
  public String getUrlName() {
    return urlName;
  }
  
  public void setUrlName(String urlName) {
    this.urlName = urlName;
  }
  
  public Boolean getPublished() {
    return published;
  }
  
  public void setPublished(Boolean published) {
    this.published = published;
  }

  public WorkspaceAccess getAccess() {
    return access;
  }
  
  public void setAccess(WorkspaceAccess access) {
    this.access = access;
  }

  public Boolean getArchived() {
    return archived;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }
  
  public String getDefaultMaterialLicense() {
    return defaultMaterialLicense;
  }
  
  public void setDefaultMaterialLicense(String defaultMaterialLicense) {
    this.defaultMaterialLicense = defaultMaterialLicense;
  }

  public OrganizationEntity getOrganizationEntity() {
    return organizationEntity;
  }

  public void setOrganizationEntity(OrganizationEntity organizationEntity) {
    this.organizationEntity = organizationEntity;
  }
  
  public WorkspaceLanguage getLanguage() {
    return language;
  }
  
  public void setLanguage(WorkspaceLanguage language) {
    this.language = language;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String identifier;

  @ManyToOne
  private SchoolDataSource dataSource;

  @ManyToOne
  private OrganizationEntity organizationEntity;

  @NotEmpty
  @NotNull
  @Column(nullable = false, unique = true)
  private String urlName;

  @NotNull
  @Column(nullable = false)
  private Boolean published;
  
  @NotNull
  @Column(nullable = false)
  @Enumerated (EnumType.STRING)
  private WorkspaceAccess access;
  
  @NotNull
  @Column(nullable = false)
  private Boolean archived;
  
  private String defaultMaterialLicense;
  
  @NotNull
  @Column(nullable = false)
  @Enumerated (EnumType.STRING)
  private WorkspaceLanguage language;
}