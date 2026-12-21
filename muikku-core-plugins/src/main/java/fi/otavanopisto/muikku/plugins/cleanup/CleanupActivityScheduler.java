package fi.otavanopisto.muikku.plugins.cleanup;

import java.util.logging.Level;
import java.util.logging.Logger;

import jakarta.ejb.EJB;
import jakarta.ejb.Schedule;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.ejb.TransactionAttribute;
import jakarta.ejb.TransactionAttributeType;
import jakarta.inject.Inject;

@Startup
@Singleton
public class CleanupActivityScheduler {
  
  @Inject
  private Logger logger;
  
  // Scheduler acts only as an orchestrator. It does not have a transaction of its own.
  // The two injected stateless EJBs will have their own separate transactions. Job
  // does the work but should it crash, especially on database level, shutdown can
  // still use its own transaction to disable this scheduler so that it won't bang its
  // head into the exact same wall in the next cycle.
  
  @EJB
  private CleanupActivityJob job;

  @EJB
  private CleanupShutdown shutdown;

  // Every eight minutes, e.g. 9.04, 9.12, 9.20, etc.
  @Schedule(hour = "*", minute = "4/8", persistent = false)
  @TransactionAttribute(TransactionAttributeType.NOT_SUPPORTED)
  public void cleanup() {
    try {
      job.cleanup();
    }
    catch (Throwable t) {
      // Only logging message as Wildfly has already logged stack trace
      logger.log(Level.SEVERE, String.format("Scheduler emergency shutdown: %s", t.getMessage()));
      shutdown.disable(CleanupAnswersJob.SETTING_ENABLED);
    }
  }
  
}
