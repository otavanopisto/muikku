package fi.otavanopisto.muikku.plugins.schooldatapyramus.rest;

import java.io.Serializable;
import java.util.Calendar;
import java.util.Date;
import java.util.GregorianCalendar;
import java.util.logging.Level;
import java.util.logging.Logger;

import jakarta.enterprise.context.SessionScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.client.Client;
import jakarta.ws.rs.client.Entity;

import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache.CachedEntity;
import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache.UserEntityCache;
import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.qualifier.PyramusUser;
import fi.otavanopisto.muikku.schooldata.BridgeResponse;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.session.local.LocalSession;

@SessionScoped
@PyramusUser
class UserPyramusClient implements PyramusClient, Serializable {

  private static final long serialVersionUID = -2643693371146903250L;

  private static final int EXPIRE_SLACK = 60; // refresh one minute before token would expire

  @Inject
  private Logger logger;
  
  @Inject
  private ClientProvider clientProvider;

  @Inject
  private UserEntityCache entityCache;

  @Inject
  @LocalSession
  private SessionController sessionController;

  @Inject
  private PyramusRestClient restClient;

  @Override
  public <T> T post(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.post(client, getAccessToken(client), path, entity, type);
  }

  @Override
  public <T> T post(String path, T entity) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.post(client, getAccessToken(client), path, entity);
  }

  @Override
  public <T> T put(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.put(client, getAccessToken(client), path, entity, type);
  }

  @Override
  public <T> T put(String path, T entity) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.put(client, getAccessToken(client), path, entity);
  }

  @Override
  public <T> T get(String path, Class<T> type) {
    CachedEntity<T> cachedEntity = entityCache.get(path, type);
    if (cachedEntity != null) {
      return cachedEntity.getData();
    }

    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    T result = restClient.get(client, getAccessToken(client), path, type);
    if (result != null) {
      entityCache.put(path, result);
    }

    return result;
  }

  @Override
  public void delete(String path) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    restClient.delete(client, getAccessToken(client), path);
  }

  @Override
  public <T> BridgeResponse<T> responseGet(String path, Class<T> type) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.responseGet(client, getAccessToken(client), path, type);
  }

  @Override
  public <T> BridgeResponse<T> responsePut(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.responsePut(client, getAccessToken(client), path, entity, type);
  }

  @Override
  public <T> BridgeResponse<T> responsePost(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    restClient.setLocale(sessionController.getLocale());
    return restClient.responsePost(client, getAccessToken(client), path, entity, type);
  }

  private String getAccessToken(Client client) {
    fi.otavanopisto.muikku.session.AccessToken accessToken = sessionController.getOAuthAccessToken("pyramus");
    if (accessToken == null) {
      return null;
    }
    Date expires = accessToken.getExpires();
    if (expires.before(new Date())) {
      synchronized (this) {
        accessToken = sessionController.getOAuthAccessToken("pyramus");
        if (accessToken == null) {
          return null;
        }
        expires = accessToken.getExpires();
        if (expires.before(new Date())) {
          logger.log(Level.FINE, String.format("Refreshing token %s... with refresh token %s...", accessToken.getToken().substring(0, 4), accessToken.getRefreshToken().substring(0, 4)));
          
          try {
            AccessToken refreshedAccessToken = restClient.refreshAccessToken(client, accessToken.getRefreshToken());
            Calendar calendar = new GregorianCalendar();
            calendar.setTime(new Date());
            calendar.add(Calendar.SECOND, (refreshedAccessToken.getExpiresIn() - EXPIRE_SLACK));
            sessionController.addOAuthAccessToken("pyramus", calendar.getTime(), refreshedAccessToken.getAccessToken(),
                refreshedAccessToken.getRefreshToken());
            return refreshedAccessToken.getAccessToken();
          }
          catch (Exception e) {
            logger.log(Level.FINE, String.format("Failed to refresh access token %s... with refresh token %s...", 
                accessToken.getToken().substring(0, 4), accessToken.getRefreshToken().substring(0, 4)));
            return null;
          }
        }
        else {
          return accessToken.getToken();
        }
      }
    }
    return accessToken.getToken();
  }

}
