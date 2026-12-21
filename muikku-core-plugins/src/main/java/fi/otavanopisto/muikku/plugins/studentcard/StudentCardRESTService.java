package fi.otavanopisto.muikku.plugins.studentcard;

import jakarta.ejb.Stateful;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

import fi.otavanopisto.muikku.model.users.EnvironmentRoleArchetype;
import fi.otavanopisto.muikku.model.users.UserEntity;
import fi.otavanopisto.muikku.plugin.PluginRESTService;
import fi.otavanopisto.muikku.schooldata.BridgeResponse;
import fi.otavanopisto.muikku.schooldata.RestCatchSchoolDataExceptions;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;
import fi.otavanopisto.muikku.schooldata.entity.StudentCard;
import fi.otavanopisto.muikku.schooldata.payload.StudentCardRESTModel;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.users.UserEntityController;
import fi.otavanopisto.security.rest.RESTPermit;
import fi.otavanopisto.security.rest.RESTPermit.Handling;

@RequestScoped
@Stateful
@Produces("application/json")
@Path ("/studentCards")
@RestCatchSchoolDataExceptions
public class StudentCardRESTService extends PluginRESTService {

  private static final long serialVersionUID = -4105588666105155763L;

  @Inject
  private SessionController sessionController;

  @Inject 
  private StudentCardController studentCardController;
  
  @Inject
  private UserEntityController userEntityController;
  
  @PUT
  @Path ("/student/{STUDENTIDENTIFIER}/studentCard/{CARDID}")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response updateStudentCardActivity(@PathParam ("STUDENTIDENTIFIER") String studentIdentifier, @PathParam ("CARDID") Long cardId, @QueryParam ("active") Boolean active) {
    
    SchoolDataIdentifier sdi = SchoolDataIdentifier.fromId(studentIdentifier);
    
    if (sdi == null) {
      return Response.status(Status.BAD_REQUEST).entity("Missing student identifier").build();
    }
    
    // Access
    if (!sessionController.hasRole(EnvironmentRoleArchetype.STUDENT)) {
      return Response.status(Status.FORBIDDEN).build();
    }
    if (!sessionController.getLoggedUser().equals(sdi)) {
      return Response.status(Status.FORBIDDEN).build();
    }
    
    // Find student card
    
    StudentCard studentCard = studentCardController.getStudentCard(sdi);
    
    if (studentCard == null) {
      return Response.status(Status.NOT_FOUND).entity(String.format("Student card for student %s not found", sdi)).build();
    }
    
    if (!studentCard.getId().equals(cardId)) {
      return Response.status(Status.BAD_REQUEST).build();
    }
    
    // Active flag is editable only if card type is not null
    if (studentCard.getType() == null) {
      return Response.status(Status.BAD_REQUEST).entity(String.format("The type of student card %s has not been set", studentCard.getId())).build();
    }
    
    // Update
    
    // Return if active is already same value as in payload
    if (studentCard.getActivity().equals("ACTIVE") && active == Boolean.TRUE || studentCard.getActivity().equals("CANCELLED") && active == Boolean.FALSE  || active == null) {
      return Response.status(Status.OK).build();
    }
    
    UserEntity userEntity = userEntityController.findUserEntityByUserIdentifier(sdi);
    
    StudentCardRESTModel restModel = new StudentCardRESTModel();
    
    restModel.setUserEntityId(userEntity.getId());
    restModel.setId(cardId);
    BridgeResponse<StudentCardRESTModel> response = studentCardController.updateActive(sdi, active);
    if (response.ok()) {
      return Response.status(response.getStatusCode()).entity(response.getEntity()).build();
    } else {
      return Response.status(response.getStatusCode()).entity(response.getMessage()).build(); 
    }
  }
  
  @GET
  @Path("/studentCard/{STUDENTIDENTIFIER}")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response getStudentCard(@PathParam ("STUDENTIDENTIFIER") String studentIdentifier) {
    
    SchoolDataIdentifier schoolDataIdentifier = SchoolDataIdentifier.fromId(studentIdentifier);

    if (schoolDataIdentifier == null) {
      return Response.status(Status.BAD_REQUEST).entity("Missing student identifier").build();
    }
    
    if (schoolDataIdentifier.equals(sessionController.getLoggedUser()) && !sessionController.hasRole(EnvironmentRoleArchetype.STUDENT)) {
      return Response.status(Status.FORBIDDEN).build();
    }
    
    StudentCard studentCard = studentCardController.getStudentCard(schoolDataIdentifier);

    return Response.ok(studentCard).build();
  }
} 