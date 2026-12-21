package fi.otavanopisto.muikku.plugins.fish;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Named;

@Named
@RequestScoped
public class RestFishWidgetBackingBean {
  
  public long getUpdateInterval() {
    return RestFishPluginDescriptor.FISH_WIDGET_UPDATE_INTERVAL;
  }
  
}
