package fi.otavanopisto.muikku.plugins.websocket;

import jakarta.ejb.Stateful;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Response;

import fi.otavanopisto.muikku.model.users.UserEntity;
import fi.otavanopisto.muikku.plugin.PluginRESTService;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.security.rest.RESTPermit;
import fi.otavanopisto.security.rest.RESTPermit.Handling;

@Stateful
@Path("/websocket")
@RequestScoped
@Produces ("application/json")
public class WebSocketRESTService extends PluginRESTService {

  private static final long serialVersionUID = 8566984492048734313L;

  @Inject
  private SessionController sessionController;
  
  @Inject
  private WebSocketMessenger websocketMessenger;
  
  @GET
  @Path ("/ticket")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response createTicket() {
    String ticket = websocketMessenger.registerTicket(sessionController.getLoggedUserEntity().getId());
    return Response.ok(ticket).build();
  }

  @GET
  @Path ("/ticket/{TICKET}/check")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response check(@PathParam("TICKET") String ticket) {
    WebSocketSessionInfo sessionInfo = websocketMessenger.getSessionInfo(ticket);
    if (sessionInfo != null) {
      UserEntity user = sessionController.getLoggedUserEntity(); 
      // Since we're logged in, the requested ticket really should belong to us but just in case it didn't,
      // we treat it as not found in order to get the logged in user to renew it properly
      return user.getId().equals(sessionInfo.getUserEntityId()) ? Response.ok(true).build() : Response.ok(false).build();
    }
    else {
      // The entire ticket (and associated websocket) has disappeared from the server
      return Response.ok(false).build();
    }
  }
  
}
