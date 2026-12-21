package fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache;

import jakarta.enterprise.context.SessionScoped;
import jakarta.enterprise.event.Observes;

import fi.otavanopisto.muikku.events.LoginEvent;

import java.io.Serializable;

@SessionScoped
public class UserEntityCache extends AbstractEntityCache implements Serializable {

  private static final long serialVersionUID = 504449191707036481L;

  @Override
  public String getType() {
    return "USER";
  }
  
  @Override
  public int getMaxEntries() {
    return 500;
  }

  public void onLogin(@Observes LoginEvent event) {
    clear();
  }

}
