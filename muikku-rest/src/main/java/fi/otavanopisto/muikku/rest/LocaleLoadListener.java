package fi.otavanopisto.muikku.rest;

import java.util.ResourceBundle;

import jakarta.inject.Inject;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;

import org.apache.commons.lang3.LocaleUtils;

import fi.otavanopisto.muikku.i18n.LocaleController;

@WebListener
public class LocaleLoadListener implements ServletContextListener {

  @Inject
  private LocaleController localeController;

  @Override
  public void contextInitialized(ServletContextEvent sce) {
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.workspace.WorkspaceRestMessages", LocaleUtils.toLocale("fi")));
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.workspace.WorkspaceRestMessages", LocaleUtils.toLocale("en")));
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.user.UserRestMessages", LocaleUtils.toLocale("fi")));
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.user.UserRestMessages", LocaleUtils.toLocale("en")));
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.worklist.WorklistRestMessages", LocaleUtils.toLocale("fi")));
    localeController.add(ResourceBundle.getBundle("fi.otavanopisto.muikku.rest.worklist.WorklistRestMessages", LocaleUtils.toLocale("en")));
  }

  @Override
  public void contextDestroyed(ServletContextEvent sce) {

  }

}
