package fi.otavanopisto.muikku.auth;

import java.io.IOException;
import java.util.EnumSet;
import java.util.logging.Level;
import java.util.logging.Logger;

import jakarta.enterprise.event.Event;
import jakarta.inject.Inject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import fi.otavanopisto.muikku.auth.AuthenticationResult.Status;
import fi.otavanopisto.muikku.events.LogoutEvent;
import fi.otavanopisto.muikku.jsf.NavigationRules;
import fi.otavanopisto.muikku.model.security.AuthSource;
import fi.otavanopisto.muikku.session.local.LocalSession;
import fi.otavanopisto.muikku.session.local.LocalSessionController;

@WebServlet("/logout")
public class LogoutServlet extends HttpServlet {

  private static final long serialVersionUID = -3642338807691092622L;

  private static final String DEFAULT_REDIRECT = "/";
  
  @Inject
  private Logger logger;
  
  @Inject
  @LocalSession
  private LocalSessionController localSessionController;

  @Inject
  private Event<LogoutEvent> logoutEvent;
  
  @Inject
  private AuthSourceController authSourceController;

  public LogoutServlet() {
    super();
  }

  protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    if (localSessionController.isLoggedIn()) {
      String authSource = localSessionController.getAuthSource();
      AuthSource authSourceByStrategy = authSourceController.findAuthSourceByStrategy(authSource);
      AuthenticationProvider authenticationProvider = authSourceController.findAuthenticationProvider(authSourceByStrategy);
      AuthenticationResult authenticationResult = authenticationProvider.processLogout(authSourceByStrategy);
      
      EnumSet<Status> successStates = EnumSet.of(Status.LOGOUT, Status.LOGOUT_WITH_REDIRECT);
  
      if (successStates.contains(authenticationResult.getStatus())) {
        String redirectTo = authenticationResult.getStatus() == Status.LOGOUT_WITH_REDIRECT ? authenticationResult.getRedirectUrl() : DEFAULT_REDIRECT;
  
        localSessionController.logout();
      
        HttpSession session = request.getSession();
        if (session != null) {
          try {
            session.invalidate();
          } catch (Exception e) {
            logger.log(Level.SEVERE, "Failed to invalidate http session", e);
          }
        }
  
        logoutEvent.fire(new LogoutEvent());
  
        response.sendRedirect(redirectTo);
      } else {
        logger.log(Level.WARNING, String.format("Logging off failed as status %s isn't in success states.", authenticationResult.getStatus()));
        response.sendRedirect(NavigationRules.INTERNAL_ERROR);
      }
    }
    else {
      response.sendRedirect(DEFAULT_REDIRECT);
    }
  }

  protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    doGet(request, response);
  }

}
