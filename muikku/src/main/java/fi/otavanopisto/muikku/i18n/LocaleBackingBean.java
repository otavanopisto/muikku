package fi.otavanopisto.muikku.i18n;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import jakarta.ejb.Stateful;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.inject.Named;

import fi.otavanopisto.muikku.session.SessionController;

@Named("i18n")
@Stateful
@RequestScoped
public class LocaleBackingBean {

  @Inject
  private SessionController sessionController;
  
  @Inject
  private LocaleController localeController;

  public Map<String, String> getText() {
    return localeController.getText(sessionController.getLocale());
  }
  
  public List<String> getLanguages() {
    List<String> result = localeController.getLanguages();
    String currentLanguage = sessionController.getLocale().getLanguage();
    Collections.sort(result);
    result.remove(currentLanguage);
    result.add(0, currentLanguage);
    return result;
  }

}
