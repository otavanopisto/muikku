package fi.otavanopisto.muikku.plugins.chat.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@Entity
public class ChatUser {

  public Long getId() {
    return id;
  }

  public Long getUserEntityId() {
    return userEntityId;
  }

  public void setUserEntityId(Long userEntityId) {
    this.userEntityId = userEntityId;
  }

  public String getNick() {
    return nick;
  }

  public void setNick(String nick) {
    this.nick = nick;
  }

  public ChatUserVisibility getVisibility() {
    return visibility;
  }

  public void setVisibility(ChatUserVisibility visibility) {
    this.visibility = visibility;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotNull
  @Column(nullable = false, unique = true)
  private Long userEntityId;

  @NotNull
  @NotEmpty
  @Column(nullable = false, unique = true)
  private String nick;
  
  @NotNull
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  private ChatUserVisibility visibility;

}
