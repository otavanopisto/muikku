package fi.otavanopisto.muikku.security;

import java.io.Serializable;
import java.net.URLEncoder;

import jakarta.enterprise.inject.Instance;
import jakarta.inject.Inject;
import jakarta.interceptor.AroundInvoke;
import jakarta.interceptor.Interceptor;
import jakarta.interceptor.InvocationContext;
import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;

import org.apache.commons.lang3.StringUtils;

import fi.otavanopisto.security.Identity;

@LoggedInWithQueryParams
@Interceptor
public class LoggedInWithQueryParamsInterceptor implements Serializable {

  private static final long serialVersionUID = -6470687459437711638L;
  
  @Inject
  private HttpServletRequest httpServletRequest;

  @Inject
  private Instance<Identity> identityInstance;

  @AroundInvoke
  public Object checkLogin(InvocationContext ctx) throws Exception {
    Identity identity = identityInstance.get();
    if (identity != null) {
      if (identity.isLoggedIn()) {
        return ctx.proceed();
      }
      else { 
        String redirectUrl = (String) httpServletRequest.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI);
        if (redirectUrl == null) {
          redirectUrl = httpServletRequest.getRequestURL().toString();
          if (!StringUtils.isEmpty(httpServletRequest.getQueryString())) {
            redirectUrl += "?" + httpServletRequest.getQueryString();
          }
        }
        return "rewrite-redirect:/login?redirectUrl=" + URLEncoder.encode(redirectUrl, "UTF-8");
      }
    }
    else {
      throw new RuntimeException("LoggedInWithQueryParamsInterceptor - Identity bean not found");
    }
  }
}