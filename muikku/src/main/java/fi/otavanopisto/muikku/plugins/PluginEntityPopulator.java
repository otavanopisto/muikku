package fi.otavanopisto.muikku.plugins;

import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;

import fi.otavanopisto.muikku.dao.plugins.PluginEntityDAO;
import fi.otavanopisto.muikku.plugin.AfterPluginInitEvent;

public class PluginEntityPopulator {
  
  @Inject
  private PluginEntityDAO pluginEntityDAO;
  
  public void populatePlugin(@Observes AfterPluginInitEvent event) {
    String name = event.getPluginName();
    
    if (pluginEntityDAO.findByName(name) == null) {
      pluginEntityDAO.create(name, true);
    }
  }
  
}
