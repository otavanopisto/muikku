package fi.otavanopisto.muikku;

import java.io.IOException;
import java.util.logging.Level;
import java.util.logging.Logger;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

public class JsessionIdAvoiderFilter implements Filter {

  @Override
  public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain) throws IOException, ServletException {
    boolean allowFilterChain = redirectToAvoidJsessionId((HttpServletRequest) req, (HttpServletResponse) res);
    if (allowFilterChain)
      chain.doFilter(req, res);
  }

  public static boolean redirectToAvoidJsessionId(HttpServletRequest req, HttpServletResponse res) {
    HttpSession s = req.getSession();
    if (s.isNew()) {

      if (!(req.isRequestedSessionIdFromCookie() && req.isRequestedSessionIdFromURL())) {
        String qs = req.getQueryString();

        String requestURI = req.getRequestURI();
        try {
          res.sendRedirect(requestURI + "?" + qs);
          return false;
        } catch (IOException e) {
          Logger.getLogger(JsessionIdAvoiderFilter.class.getName()).log(Level.INFO, "Error sending redirect. " + e.getMessage());
        }
      }
    }
    return true;
  }

  @Override
  public void init(FilterConfig filterConfig) throws ServletException {
  }

  @Override
  public void destroy() {
  }
}