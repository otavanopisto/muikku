package fi.otavanopisto.muikku.search;

import jakarta.enterprise.event.Observes;
import jakarta.enterprise.inject.spi.AnnotatedType;
import jakarta.enterprise.inject.spi.Extension;
import jakarta.enterprise.inject.spi.ProcessAnnotatedType;

import fi.otavanopisto.muikku.search.annotations.Indexable;

public class SearchConfiguratorCDIExtension implements Extension {
  
  public <T> void processAnnotatedType(@Observes ProcessAnnotatedType<T> processAnnotatedType) {
    AnnotatedType<T> annotatedType = processAnnotatedType.getAnnotatedType();
    Indexable indexable = annotatedType.getAnnotation(Indexable.class);
    if (indexable != null) {
      IndexableEntityVault.addEntity(indexable);
    }
  }
  
}

