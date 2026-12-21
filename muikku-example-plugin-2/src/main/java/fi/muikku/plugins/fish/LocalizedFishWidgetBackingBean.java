package fi.otavanopisto.muikku.plugins.fish;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.inject.Named;
import java.util.Random;

@Named
@RequestScoped
public class LocalizedFishWidgetBackingBean {
  @Inject
  private LocalizedFishWidgetController fishWidgetController;
  
  public String getText() {
    int index = new Random().nextInt(fishWidgetController.getCount());
    return fishWidgetController.getText(index);
  }
}
