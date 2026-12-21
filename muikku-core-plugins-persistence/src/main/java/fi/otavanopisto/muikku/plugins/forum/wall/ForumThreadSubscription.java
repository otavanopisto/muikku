package fi.otavanopisto.muikku.plugins.forum.wall;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import fi.otavanopisto.muikku.plugins.forum.model.ForumThread;

@Entity
public class ForumThreadSubscription {

  public ForumThread getForumThread() {
    return forumThread;
  }

  public void setForumThread(ForumThread forumThread) {
    this.forumThread = forumThread;
  }

  public Long getId() {
    return id;
  }

  public Long getUser() {
    return user;
  }

  public void setUser(Long user) {
    this.user = user;
  }

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;

  @Column (name = "user_id")
  private Long user;

  @ManyToOne
  private ForumThread forumThread;
}
