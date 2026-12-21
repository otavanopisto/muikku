package fi.otavanopisto.muikku.plugins.websocket;

import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;

public class WebSocketPingHandler {
  
  @Inject
  private WebSocketMessenger webSocketMessenger;
  
  public void handlePing(@Observes @MuikkuWebSocketEvent("ping:ping") WebSocketMessageEvent event) {
    webSocketMessenger.sendMessage("ping:pong", event.getMessage().getData(), event.getTicket());
  }
}