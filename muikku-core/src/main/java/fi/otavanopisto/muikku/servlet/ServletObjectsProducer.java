package fi.otavanopisto.muikku.servlet;

import jakarta.enterprise.inject.Produces;
import jakarta.inject.Inject;

public class ServletObjectsProducer {

  @Inject
  private ServletObjectsContainer servletObjectsContainer;

  /**
   * Producer for the BaseUrl annotation.
   * 
   * @return The current base URL (including context path)
   */
  @Produces 
  @BaseUrl
  public String produceBaseUrl() {
    return servletObjectsContainer.getBaseUrl();
  }
  
}
