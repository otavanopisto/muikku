package fi.otavanopisto.muikku.plugins.user.rest;

import java.io.IOException;

import jakarta.ejb.Stateful;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.CacheControl;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.EntityTag;
import jakarta.ws.rs.core.Request;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.ResponseBuilder;
import jakarta.ws.rs.core.Response.Status;
import jakarta.xml.bind.DatatypeConverter;

import org.apache.commons.codec.digest.DigestUtils;
import org.apache.commons.lang3.StringUtils;

import fi.otavanopisto.muikku.files.TempFileUtils;
import fi.otavanopisto.muikku.model.users.EnvironmentRoleArchetype;
import fi.otavanopisto.muikku.model.users.UserEntity;
import fi.otavanopisto.muikku.model.users.UserEntityFile;
import fi.otavanopisto.muikku.model.users.UserEntityFileVisibility;
import fi.otavanopisto.muikku.model.users.UserSchoolDataIdentifier;
import fi.otavanopisto.muikku.plugin.PluginRESTService;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.users.UserEntityController;
import fi.otavanopisto.muikku.users.UserEntityFileController;
import fi.otavanopisto.muikku.users.UserSchoolDataIdentifierController;
import fi.otavanopisto.security.rest.RESTPermit;
import fi.otavanopisto.security.rest.RESTPermit.Handling;

@RequestScoped
@Path("/user/files")
@Stateful
@Produces("application/json")
public class UserEntityFileRESTService extends PluginRESTService {

  private static final long serialVersionUID = 8589224539219569240L;
  
  @Inject
  private UserEntityController userEntityController;

  @Inject
  private UserEntityFileController userEntityFileController;

  @Inject
  private UserSchoolDataIdentifierController userSchoolDataIdentifierController;
  
  @Inject
  private SessionController sessionController;
  
  @POST
  @Path("/")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response createUserEntityFile(RestUserEntityFile entity) {
    
    // Entity validation
    
    if (StringUtils.isBlank(entity.getContentType())) {
      return Response.status(Status.BAD_REQUEST).entity("contentType is missing").build();
    }
    if (StringUtils.isBlank(entity.getFileId()) && StringUtils.isBlank(entity.getBase64Data())) {
      return Response.status(Status.BAD_REQUEST).entity("fileId or base64Data is missing").build();
    }
    if (StringUtils.isBlank(entity.getIdentifier())) {
      return Response.status(Status.BAD_REQUEST).entity("identifier is missing").build();
    }
    if (StringUtils.isBlank(entity.getName())) {
      return Response.status(Status.BAD_REQUEST).entity("name is missing").build();
    }
    if (entity.getVisibility() == null) {
      return Response.status(Status.BAD_REQUEST).entity("visibility is missing").build();
    }
    
    // File data (fileId)
    
    byte[] content = null;
    if (StringUtils.isNotBlank(entity.getFileId())) {
      try {
        content = TempFileUtils.getTempFileData(entity.getFileId());
      }
      catch (IOException e) {
        return Response.status(Status.INTERNAL_SERVER_ERROR).entity(e.getMessage()).build();
      }
    }
    else if (StringUtils.isNotBlank(entity.getBase64Data())) {
      String base64Image = entity.getBase64Data().split(",")[1];
      content = DatatypeConverter.parseBase64Binary(base64Image);
    }
    if (content == null) {
      return Response.status(Status.BAD_REQUEST).entity("fileId is invalid").build();
    }
    
    // Store file
    
    UserEntityFile userEntityFile = userEntityFileController.storeUserEntityFile(entity.getIdentifier(), entity.getName(), entity.getContentType(), content, entity.getVisibility());
    if (userEntityFile == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    else {
      return Response.ok(createRestModel(userEntityFile)).build();
    }
  }
  
  @GET
  @Path("/user/{USERENTITYID}/identifier/{IDENTIFIER}")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response getFileContent(@PathParam("USERENTITYID") Long userEntityId, @PathParam("IDENTIFIER") String identifier, @Context Request request) {
    
    // Check if the file exists
    
    UserEntity userEntity = userEntityController.findUserEntityById(userEntityId);
    if (userEntity == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    UserEntityFile userEntityFile = userEntityFileController.findByUserEntityAndIdentifier(userEntity, identifier);
    if (userEntityFile == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    
    // Check if the caller has access to the file
    
    if (userEntityFile.getVisibility() != UserEntityFileVisibility.PUBLIC) {
      UserEntity loggedUserEntity = sessionController.getLoggedUserEntity();
      if (loggedUserEntity == null) {
        return Response.status(Status.NOT_FOUND).build(); 
      }
      else if (!userEntityFile.getUserEntity().getId().equals(loggedUserEntity.getId())) {
        if (userEntityFile.getVisibility() == UserEntityFileVisibility.STAFF) {
          UserSchoolDataIdentifier userSchoolDataIdentifier = userSchoolDataIdentifierController.findUserSchoolDataIdentifierBySchoolDataIdentifier(sessionController.getLoggedUser());
          if (userSchoolDataIdentifier == null || userSchoolDataIdentifier.hasRole(EnvironmentRoleArchetype.STUDENT)) {
            return Response.status(Status.NOT_FOUND).build();
          }
        }
        else {
          return Response.status(Status.NOT_FOUND).build();
        }
      }
    }
    
    // Serve the content

    String tagIdentifier = String.format("%d-%s-%d", userEntityFile.getUserEntity().getId(), userEntityFile.getIdentifier(), userEntityFile.getLastModified().getTime());
    EntityTag tag = new EntityTag(DigestUtils.md5Hex(String.valueOf(tagIdentifier)));
    ResponseBuilder builder = request.evaluatePreconditions(tag);
    if (builder != null) {
      return builder.build();
    }
    CacheControl cacheControl = new CacheControl();
    cacheControl.setMustRevalidate(true);
    byte[] data = userEntityFile.getData();
    return Response.ok(data)
      .cacheControl(cacheControl)
      .tag(tag)
      .header("Content-Length", data.length)
      .header("Content-Disposition", String.format("attachment; filename=\"%s\"", userEntityFile.getName()))
      .type(userEntityFile.getContentType())
      .build();
  }
  
  @DELETE
  @Path("/{USERENTITYID}/identifier/{IDENTIFIER}")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response deleteFile(@PathParam("USERENTITYID") Long userEntityId, @PathParam("IDENTIFIER") String identifier, @Context Request request) {
    // Check if the file exist
    UserEntity userEntity = userEntityController.findUserEntityById(userEntityId);
    if (userEntity == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    UserEntityFile userEntityFile = userEntityFileController.findByUserEntityAndIdentifier(userEntity, identifier);
    if (userEntityFile == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    
    //Check wheter the logged in user is the same as this user or whether it's an administrator
    UserSchoolDataIdentifier userSchoolDataIdentifier = userSchoolDataIdentifierController.findUserSchoolDataIdentifierBySchoolDataIdentifier(sessionController.getLoggedUser());
    UserEntity loggedUserEntity = userSchoolDataIdentifier != null ? userSchoolDataIdentifier.getUserEntity() : null;
    if (userSchoolDataIdentifier == null || loggedUserEntity == null) {
      return Response.status(Status.FORBIDDEN).build();
    }
    
    boolean isOwnerOfTheFile = userEntity.getId().equals(loggedUserEntity.getId());
    boolean isAdministrator = userSchoolDataIdentifier.hasRole(EnvironmentRoleArchetype.ADMINISTRATOR);
    boolean isStaff = userSchoolDataIdentifier.isStaff();
    boolean isStaffAndFileIsAccessibleByStaff = isStaff && (
        userEntityFile.getVisibility() == UserEntityFileVisibility.STAFF || userEntityFile.getVisibility() == UserEntityFileVisibility.PUBLIC);
    if (!isOwnerOfTheFile && !isAdministrator && !isStaffAndFileIsAccessibleByStaff) {
      return Response.status(Status.FORBIDDEN).build();
    }
    
    userEntityFileController.deleteUserEntityFile(userEntityFile);
  
    return Response.noContent().build();
  }

  private RestUserEntityFile createRestModel(UserEntityFile userEntityFile) {
    RestUserEntityFile restUserEntityFile = new RestUserEntityFile();
    restUserEntityFile.setContentType(userEntityFile.getContentType());
    restUserEntityFile.setId(userEntityFile.getId());
    restUserEntityFile.setIdentifier(userEntityFile.getIdentifier());
    restUserEntityFile.setName(userEntityFile.getName());
    restUserEntityFile.setUserEntityId(userEntityFile.getUserEntity().getId());
    restUserEntityFile.setVisibility(userEntityFile.getVisibility());
    return restUserEntityFile;
  }
  
}
