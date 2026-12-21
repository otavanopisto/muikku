package fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache;

import fi.otavanopisto.muikku.cache.CacheFlushEvent;

import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;

public class CacheFlushListener {
  
  @Inject
  private EntityCacheEvictor entityCacheEvictor;

  public void onCacheFlush(@Observes CacheFlushEvent event) {
    entityCacheEvictor.flushAll();
  }
  
}
