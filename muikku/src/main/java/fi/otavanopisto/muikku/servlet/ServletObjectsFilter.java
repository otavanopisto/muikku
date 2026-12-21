package fi.otavanopisto.muikku.servlet;

import java.io.IOException;

import jakarta.inject.Inject;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;

@WebFilter (urlPatterns = "/*")
public class ServletObjectsFilter implements Filter {
  
  @Inject
  private ServletObjectsContainer servletObjectsContainer;
	
	@Override
	public void init(FilterConfig filterConfig) throws ServletException {
	}

	@Override
	public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain) throws IOException, ServletException {
	  if (req instanceof HttpServletRequest) {
            HttpServletRequest request = (HttpServletRequest) req;
	    String currentUrl = request.getRequestURL().toString();
	    String pathInfo = request.getRequestURI();
	    servletObjectsContainer.setBaseUrl(currentUrl.substring(0, currentUrl.length() - pathInfo.length()) + request.getContextPath());
	  } 
	  chain.doFilter(req, resp);
	}

	@Override
	public void destroy() {
	}

}
