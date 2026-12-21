package fi.otavanopisto.muikku.plugins.websocket;

import jakarta.inject.Inject;
import jakarta.websocket.CloseReason;
import jakarta.websocket.EndpointConfig;
import jakarta.websocket.OnClose;
import jakarta.websocket.OnMessage;
import jakarta.websocket.OnOpen;
import jakarta.websocket.Session;
import jakarta.websocket.server.PathParam;
import jakarta.websocket.server.ServerEndpoint;

@ServerEndpoint ("/ws/socket/{TICKET}")
public class WebSocket {
  
  @Inject
  private WebSocketMessenger webSocketMessenger;
  
  @OnOpen
  public void onOpen(final Session client, EndpointConfig endpointConfig, @PathParam("TICKET") String ticket) {
    webSocketMessenger.openSession(client, ticket);
  }
  
  @OnClose
  public void onClose(final Session session, CloseReason closeReason, @PathParam("TICKET") String ticket) {
    webSocketMessenger.discardSession(session, ticket, closeReason);
  }

  @OnMessage
  public void onMessage(String message, Session session, @PathParam("TICKET") String ticket) {
    webSocketMessenger.handleMessage(message, session, ticket);
  }
  
}