package fi.otavanopisto.muikku.plugins.forgotpassword;

import java.util.logging.Logger;

import jakarta.ejb.Schedule;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;

import fi.otavanopisto.muikku.dao.users.UserPendingPasswordChangeDAO;

@Startup
@Singleton
public class ExpiredPasswordResetRequestCleanupScheduler {
  
  @Inject
  private Logger logger;
  
  @Inject
  private UserPendingPasswordChangeDAO userPendingPasswordChangeDAO;

  @Schedule(dayOfWeek = "*", hour="9", persistent = false)
  public void cleanup() {
    long total = userPendingPasswordChangeDAO.count();
    int countExpired = userPendingPasswordChangeDAO.deleteExpired();
    
    logger.info(String.format("Removed %d/%d expired pending password change requests.", countExpired, total));
  }
  
}
