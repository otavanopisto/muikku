package fi.otavanopisto.muikku;

import java.io.IOException;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;

public class EncodingFilter implements Filter {

  public void init(FilterConfig fc) throws ServletException {
    this.filterConfig = fc;
    this.encoding = filterConfig.getInitParameter("encoding");
  }

  public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain) throws IOException, ServletException {
    req.setCharacterEncoding(encoding);
    resp.setCharacterEncoding(encoding);
    chain.doFilter(req, resp);
  }

  public void destroy() {
  }

  private String encoding;
  private FilterConfig filterConfig;

}