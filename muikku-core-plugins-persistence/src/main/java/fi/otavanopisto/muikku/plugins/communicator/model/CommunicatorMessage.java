package fi.otavanopisto.muikku.plugins.communicator.model;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.hibernate.Length;

import jakarta.persistence.Basic;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PersistenceException;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import fi.otavanopisto.security.ContextReference;

@Entity
@Table (
    indexes = {
        // Index for automated trash folder archive task
        @Index ( columnList = "archivedBySender, trashedBySender, trashedBySenderTimestamp" ),
    }
)
public class CommunicatorMessage implements ContextReference {

  public Long getId() {
    return id;
  }
  
  public CommunicatorMessageId getCommunicatorMessageId() {
    return communicatorMessageId;
  }

  public void setCommunicatorMessageId(CommunicatorMessageId communicatorMessageId) {
    this.communicatorMessageId = communicatorMessageId;
  }
  
  public CommunicatorMessageCategory getCategory() {
    return category;
  }
  
  public void setCategory(CommunicatorMessageCategory category) {
    this.category = category;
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

  public Long getSender() {
    return sender;
  }

  public void setSender(Long sender) {
    this.sender = sender;
  }

  public Boolean getArchivedBySender() {
    return archivedBySender;
  }

  public void setArchivedBySender(Boolean archivedBySender) {
    this.archivedBySender = archivedBySender;
  }

  public Set<Long> getTags() {
    return tags;
  }
  
  public void setTags(Set<Long> tags) {
    this.tags = tags;
  }
  
  public void addTag(Long tagId) {
    if (!tags.contains(tagId)) {
      tags.add(tagId);
    } else {
      throw new PersistenceException("Entity already has this tag");
    }
  }
  
  public void removeTag(Long tagId) {
    if (tags.contains(tagId)) {
      tags.remove(tagId);
    } else {
      throw new PersistenceException("Entity does not have this tag");
    }
  }
  
  public Boolean getTrashedBySender() {
    return trashedBySender;
  }

  public void setTrashedBySender(Boolean trashedBySender) {
    this.trashedBySender = trashedBySender;
  }

  public Date getTrashedBySenderTimestamp() {
    return trashedBySenderTimestamp;
  }

  public void setTrashedBySenderTimestamp(Date trashedBySenderTimestamp) {
    this.trashedBySenderTimestamp = trashedBySenderTimestamp;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private CommunicatorMessageId communicatorMessageId;

  @Column (nullable = false, name = "sender_id")
  private Long sender;
  
  @ManyToOne
  private CommunicatorMessageCategory category;
  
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
  @Temporal (value=TemporalType.TIMESTAMP)
  private Date created;
  
  @NotNull
  @Column(nullable = false)
  private Boolean archivedBySender;
  
  @NotNull
  @Column(nullable = false)
  private Boolean trashedBySender;
  
  @Column
  @Temporal (value = TemporalType.TIMESTAMP)
  private Date trashedBySenderTimestamp;
  
  @ElementCollection
  @CollectionTable (name="communicatormessage_tags", joinColumns=@JoinColumn(name="communicatorMessage_id"))
  @Column
  private Set<Long> tags = new HashSet<Long>();
  
  @OneToMany(mappedBy = "communicatorMessage")
  private List<CommunicatorMessageRecipient> recipients = new ArrayList<>();
}
