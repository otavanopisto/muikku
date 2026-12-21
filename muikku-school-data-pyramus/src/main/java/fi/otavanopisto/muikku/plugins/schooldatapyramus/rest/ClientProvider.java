package fi.otavanopisto.muikku.plugins.schooldatapyramus.rest;

import java.security.KeyManagementException;
import java.security.NoSuchAlgorithmException;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;
import java.util.logging.Logger;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import javax.net.ssl.HostnameVerifier;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSession;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import jakarta.ws.rs.client.Client;
import jakarta.ws.rs.client.ClientBuilder;
import jakarta.ws.rs.ext.ContextResolver;

import org.jboss.resteasy.client.jaxrs.ResteasyClientBuilder;
import org.jboss.resteasy.client.jaxrs.cache.BrowserCacheFeature;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

@ApplicationScoped
public class ClientProvider {
  
  @Inject
  private Logger logger;
  
  @PostConstruct
  public void init() {
    ResteasyClientBuilder builder = (ResteasyClientBuilder) ClientBuilder.newBuilder();
    // Trust all only on development environment
    if ("development".equals(System.getProperties().getProperty("system.environment"))) {
      builder = trustSelfSignedCerts(builder);
    }
    client = builder
        .connectionPoolSize(50)                           // Max total connections across all hosts
        .maxPooledPerRoute(50)                            // Max concurrent connections to your single target host
        .connectionTTL(5, TimeUnit.MINUTES)               // Max lifetime of a connection before forced recycle
        .register(new JacksonConfigurator())
        .register(new BrowserCacheFeature())
        .build();
  }

  public Client getClient() {
    return client;
  }
  
  @PreDestroy
  public void destroy() {
    if (client != null) {
      client.close();
    }
  }  
  
  private ResteasyClientBuilder trustSelfSignedCerts(ResteasyClientBuilder builder) {
    TrustManager[] trustAllCerts = new TrustManager[] { new X509TrustManager() {
      public java.security.cert.X509Certificate[] getAcceptedIssuers() {
        return null;
      }
      public void checkClientTrusted(java.security.cert.X509Certificate[] certs, String authType) {
      }
      public void checkServerTrusted(java.security.cert.X509Certificate[] certs, String authType) {
      }
    } };

    SSLContext sslContext = null;
    try {
      sslContext = SSLContext.getInstance("SSL");
      sslContext.init(null, trustAllCerts, new java.security.SecureRandom());
    } catch (NoSuchAlgorithmException | KeyManagementException e) {
      logger.log(Level.SEVERE, "Failed to initialize trust all certificate manager", e);
    }

    HostnameVerifier fakeHostnameVerifier = new HostnameVerifier() {
      @Override
      public boolean verify(String hostname, SSLSession session) {
        return true;
      }
    };
    
    return builder.sslContext(sslContext).hostnameVerifier(fakeHostnameVerifier);
  }

  private static class JacksonConfigurator implements ContextResolver<ObjectMapper> {
    private final ObjectMapper mapper = new ObjectMapper().registerModule(new JavaTimeModule());
    @Override
    public ObjectMapper getContext(Class<?> type) {
      return mapper;
    }
  }

  private Client client;

}