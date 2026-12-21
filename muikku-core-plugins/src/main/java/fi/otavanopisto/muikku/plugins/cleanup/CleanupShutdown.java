package fi.otavanopisto.muikku.plugins.cleanup;

import jakarta.ejb.Stateless;
import jakarta.ejb.TransactionAttribute;
import jakarta.ejb.TransactionAttributeType;
import jakarta.inject.Inject;

import fi.otavanopisto.muikku.controller.SystemSettingsController;

@Stateless
public class CleanupShutdown {

  @Inject
  private SystemSettingsController systemSettingsController;
  
  // Shouldn't ever get mixed up with any other transaction but just for the
  // heck of it, let's explicitly state that this needs to run in its own
  @TransactionAttribute(TransactionAttributeType.REQUIRES_NEW)
  public void disable(String enabledKey) {
    systemSettingsController.setSetting(enabledKey, Boolean.toString(false));
  }

}
