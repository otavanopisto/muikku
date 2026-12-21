package fi.otavanopisto.muikku.plugins.login;

import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;

import fi.otavanopisto.muikku.events.LoginEvent;
import fi.otavanopisto.muikku.plugins.activitylog.ActivityLogController;
import fi.otavanopisto.muikku.plugins.activitylog.model.ActivityLogType;

public class LoginListener {

  @Inject
  private ActivityLogController activityLogController;

  public void onLogin(@Observes LoginEvent loginEvent) {
    activityLogController.createActivityLog(loginEvent.getUserEntityId(), ActivityLogType.SESSION_LOGGEDIN);
  }

}
