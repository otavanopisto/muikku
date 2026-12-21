package fi.otavanopisto.muikku.model.oauth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@Entity
public class RequestToken extends Token {

  public RequestToken() {
    setType(TokenType.REQUEST);
  }
  
  public String getCallback() {
    return callback;
  }
  
  public void setCallback(String callback) {
    this.callback = callback;
  }
  
  public String getVerifier() {
    return verifier;
  }
  
  public void setVerifier(String verifier) {
    this.verifier = verifier;
  }

  @Column (nullable = false)
  @NotEmpty
  @NotNull
  private String callback;
  
  private String verifier;
}