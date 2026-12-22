package fi.otavanopisto.muikku.plugins.announcer.model;

import java.util.Date;
import java.util.List;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@Entity
public class Announcement {

  public Long getId() {
    return id;
  }

  public Long getPublisherUserEntityId() {
    return publisherUserEntityId;
  }

  public void setPublisherUserEntityId(Long sender) {
    this.publisherUserEntityId = sender;
  }

  public String getCaption() {
    return caption;
  }

  public void setCaption(String caption) {
    this.caption = caption;
  }

  public String getContent() {
    return content;
  }

  public void setContent(String content) {
    this.content = content;
  }

  public Date getCreated() {
    return created;
  }

  public void setCreated(Date created) {
    this.created = created;
  }

  public Date getStartDate() {
    return startDate;
  }

  public void setStartDate(Date startDate) {
    this.startDate = startDate;
  }

  public Date getEndDate() {
    return endDate;
  }

  public void setEndDate(Date endDate) {
    this.endDate = endDate;
  }
  
  public Boolean getArchived() {
    return archived;
  }
  
  public void setArchived(Boolean archived) {
    this.archived = archived;
  }
  
  public Boolean getPubliclyVisible() {
    return publiclyVisible;
  }
  
  public void setPubliclyVisible(Boolean publiclyVisible) {
    this.publiclyVisible = publiclyVisible;
  }

  public Long getOrganizationEntityId() {
    return organizationEntityId;
  }

  public void setOrganizationEntityId(Long organizationEntityId) {
    this.organizationEntityId = organizationEntityId;
  }

  public List<AnnouncementCategory> getCategories() {
    return categories;
  }

  public void setCategories(List<AnnouncementCategory> categories) {
    this.categories = categories;
  }
    
  public boolean isPinned() {
    return pinned;
  }

  public void setPinned(boolean pinned) {
    this.pinned = pinned;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @Column (name = "publisherUserEntity_id")
  private Long publisherUserEntityId;
  
  @Column (name = "organizationEntity_id")
  private Long organizationEntityId;
  
  @NotNull
  @NotEmpty
  @Column (nullable = false, length = 1024)
  private String caption;

  @NotNull
  @NotEmpty
  @Basic(optional = false)
  @Lob
  private String content;

  @NotNull
  @Column (updatable=false, nullable=false)
  @Temporal (value=TemporalType.DATE)
  private Date created;

  @NotNull
  @Column (nullable=false)
  @Temporal (value=TemporalType.DATE)
  private Date startDate;

  @NotNull
  @Column (nullable=false)
  @Temporal (value=TemporalType.DATE)
  private Date endDate;

  @Column (nullable=false)
  private Boolean archived;
  
  @Column (nullable=false)
  private Boolean publiclyVisible;
  
  @ManyToMany
  @JoinTable (name = "AnnouncementCategories", joinColumns = @JoinColumn(name = "announcement_id"), inverseJoinColumns = @JoinColumn(name = "announcementCategory_id"))
  private List<AnnouncementCategory> categories;
  
  @OneToMany(mappedBy = "announcement", fetch = FetchType.LAZY)
  private List<AnnouncementRecipient> announcementRecipients;

  @Column (nullable=false)
  private boolean pinned;
}