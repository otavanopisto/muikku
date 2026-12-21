package fi.otavanopisto.muikku.model.users;

import java.util.Arrays;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.muikku.model.base.SchoolDataSource;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;

@Entity
@Table(uniqueConstraints = { @UniqueConstraint(columnNames = { "dataSource_id", "identifier" }) })
public class UserSchoolDataIdentifier {

  public Long getId() {
    return id;
  }

  @Transient
  public SchoolDataIdentifier schoolDataIdentifier() {
    return new SchoolDataIdentifier(getIdentifier(), getDataSource().getIdentifier());
  }
  
  public SchoolDataSource getDataSource() {
    return dataSource;
  }

  public void setDataSource(SchoolDataSource dataSource) {
    this.dataSource = dataSource;
  }

  public UserEntity getUserEntity() {
    return userEntity;
  }

  public void setUserEntity(UserEntity userEntity) {
    this.userEntity = userEntity;
  }

  public String getIdentifier() {
    return identifier;
  }

  public void setIdentifier(String identifier) {
    this.identifier = identifier;
  }

  public Boolean getArchived() {
    return archived;
  }

  public void setArchived(Boolean archived) {
    this.archived = archived;
  }

  public OrganizationEntity getOrganization() {
    return organization;
  }

  public void setOrganization(OrganizationEntity organization) {
    this.organization = organization;
  }

  @Transient
  public boolean hasRole(EnvironmentRoleArchetype role) {
    return hasAnyRole(role);
  }
  
  @Transient
  public boolean hasAnyRole(EnvironmentRoleArchetype ... roles) {
    List<EnvironmentRoleEntity> roleEntities = getRoles();
    if (roleEntities != null) {
      List<EnvironmentRoleArchetype> rolesAsList = Arrays.asList(roles);
      return roleEntities.stream().map(EnvironmentRoleEntity::getArchetype).anyMatch(rolesAsList::contains);
    }
    
    return false;
  }
  
  @Transient
  public boolean isStaff() {
    return hasAnyRole(
        EnvironmentRoleArchetype.TEACHER,
        EnvironmentRoleArchetype.ADMINISTRATOR,
        EnvironmentRoleArchetype.MANAGER,
        EnvironmentRoleArchetype.STUDY_PROGRAMME_LEADER,
        EnvironmentRoleArchetype.STUDY_GUIDER
    );
  }
  
  public List<EnvironmentRoleEntity> getRoles() {
    return roles;
  }

  public void setRoles(List<EnvironmentRoleEntity> roles) {
    this.roles = roles;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotEmpty
  @NotNull
  @Column(nullable = false)
  private String identifier;

  @ManyToOne
  private SchoolDataSource dataSource;

  @ManyToOne
  private UserEntity userEntity;

  @ManyToMany (fetch = FetchType.EAGER, cascade = CascadeType.ALL)
  @JoinTable (name = "UserSchoolDataIdentifierRoles", joinColumns = @JoinColumn(name = "userSchoolDataIdentifier_id"), inverseJoinColumns = @JoinColumn(name = "role"))
  private List<EnvironmentRoleEntity> roles;

  @ManyToOne
  private OrganizationEntity organization;

  @NotNull
  @Column(nullable = false)
  private Boolean archived;
}