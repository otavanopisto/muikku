package fi.otavanopisto.muikku.plugins.schooldatapyramus.rest;

import jakarta.annotation.PostConstruct;
import jakarta.ejb.Lock;
import jakarta.ejb.LockType;
import jakarta.ejb.Singleton;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.client.Client;
import jakarta.ws.rs.client.Entity;

import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache.CachedEntity;
import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.cache.SystemEntityCache;
import fi.otavanopisto.muikku.plugins.schooldatapyramus.rest.qualifier.PyramusSystem;
import fi.otavanopisto.muikku.schooldata.BridgeResponse;
import fi.otavanopisto.muikku.schooldata.SchoolDataBridgeUnauthorizedException;

@ApplicationScoped
@PyramusSystem
@Singleton
@Lock (LockType.WRITE)
class SystemPyramusClient implements PyramusClient {
  
  @Inject
  private ClientProvider clientProvider;

  @Inject
  private PyramusRestClient restClient;
  
  @Inject
  private SystemEntityCache entityCache;
  
  @Inject
  private SystemAccessTokenProvider systemAccessTokenProvider;

  @PostConstruct
  public void init() {
    
  }

  @Override
  public <T> T post(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      return restClient.post(client, getAccessToken(client), path, entity, type);
    } 
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.post(client, getAccessToken(client), path, entity, type);
    }
  }

  @Override
  public <T> T post(String path, T entity) {
    Client client = clientProvider.getClient();
    try {
      return restClient.post(client, getAccessToken(client), path, entity);
    } 
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.post(client, getAccessToken(client), path, entity);
    }
  }
  
  @Override
  public <T> T put(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      return restClient.put(client, getAccessToken(client), path, entity, type);
    } 
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.put(client, getAccessToken(client), path, entity, type);
    }
  }

  @Override
  public <T> T put(String path, T entity) {
    Client client = clientProvider.getClient();
    try {
      return restClient.put(client, getAccessToken(client), path, entity);
    } 
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.put(client, getAccessToken(client), path, entity);
    }
  }

  @Override
  // TODO: Maybe Lock(READ)?
  public <T> T get(String path, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      CachedEntity<T> cachedEntity = entityCache.get(path, type);
      if (cachedEntity != null) {
        return cachedEntity.getData();
      }
      
      T result = restClient.get(client, getAccessToken(client), path, type);
      if (result != null) {
        entityCache.put(path, result);
      }
      
      return result;
    }
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      T result = restClient.get(client, getAccessToken(client), path, type);
      if (result != null) {
        entityCache.put(path, result);
      }
      
      return result;
    }
  }

  @Override
  public void delete(String path) {
    Client client = clientProvider.getClient();
    try {
      restClient.delete(client, getAccessToken(client), path);      
    } 
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      restClient.delete(client, getAccessToken(client), path);      
    }
  }

  @Override
  public <T> BridgeResponse<T> responseGet(String path, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      return restClient.responseGet(client, getAccessToken(client), path, type);
    }
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.responseGet(client, getAccessToken(client), path, type);
    }
  }

  @Override
  public <T> BridgeResponse<T> responsePut(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      return restClient.responsePut(client, getAccessToken(client), path, entity, type);
    }
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.responsePut(client, getAccessToken(client), path, entity, type);
    }
  }

  @Override
  public <T> BridgeResponse<T> responsePost(String path, Entity<?> entity, Class<T> type) {
    Client client = clientProvider.getClient();
    try {
      return restClient.responsePost(client, getAccessToken(client), path, entity, type);
    }
    catch (SchoolDataBridgeUnauthorizedException http401) {
      // 401: Token expired or invalid, refresh token
      systemAccessTokenProvider.refreshAccessToken(restClient, client);
      // Try again
      return restClient.responsePost(client, getAccessToken(client), path, entity, type);
    }
  }
  
  private String getAccessToken(Client client) {
    return systemAccessTokenProvider.getAccessToken(restClient, client);
  }

}
