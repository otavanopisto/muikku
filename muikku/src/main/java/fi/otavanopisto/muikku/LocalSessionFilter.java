package fi.otavanopisto.muikku;

import java.io.IOException;

import jakarta.inject.Inject;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;

import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.session.SessionControllerDelegate;
import fi.otavanopisto.muikku.session.local.LocalSession;

@WebFilter(
  dispatcherTypes = {
    DispatcherType.REQUEST,
  	DispatcherType.FORWARD
  },  
  urlPatterns = "*"
)
public class LocalSessionFilter implements Filter {

  @Inject
  @LocalSession
  private SessionController sessionController;

  @Inject
  private SessionController sessionControllerDelegate;
  
  @Override
  public void init(FilterConfig filterConfig) throws ServletException {
  }

  @Override
  public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
    ((SessionControllerDelegate) sessionControllerDelegate).setImplementation(sessionController);
    chain.doFilter(request, response);
  }

  @Override
  public void destroy() {
  }

}
