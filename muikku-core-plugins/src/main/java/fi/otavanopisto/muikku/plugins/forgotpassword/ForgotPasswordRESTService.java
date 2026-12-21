package fi.otavanopisto.muikku.plugins.forgotpassword;

import java.util.Date;

import jakarta.ejb.Stateful;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

import org.apache.commons.lang3.time.DateUtils;

import fi.otavanopisto.muikku.controller.SystemSettingsController;
import fi.otavanopisto.muikku.dao.users.UserPendingPasswordChangeDAO;
import fi.otavanopisto.muikku.i18n.LocaleController;
import fi.otavanopisto.muikku.mail.Mailer;
import fi.otavanopisto.muikku.model.users.UserEntity;
import fi.otavanopisto.muikku.model.users.UserPendingPasswordChange;
import fi.otavanopisto.muikku.plugin.PluginRESTService;
import fi.otavanopisto.muikku.rest.RESTPermitUnimplemented;
import fi.otavanopisto.muikku.schooldata.BridgeResponse;
import fi.otavanopisto.muikku.schooldata.RestCatchSchoolDataExceptions;
import fi.otavanopisto.muikku.schooldata.SchoolDataBridgeSessionController;
import fi.otavanopisto.muikku.schooldata.UserSchoolDataController;
import fi.otavanopisto.muikku.schooldata.payload.CredentialResetPayload;
import fi.otavanopisto.muikku.servlet.BaseUrl;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.users.UserEntityController;

@Path("/forgotpassword")
@RequestScoped
@Stateful
@Produces ("application/json")
@RestCatchSchoolDataExceptions
public class ForgotPasswordRESTService extends PluginRESTService {

  private static final long serialVersionUID = -3009238121067011985L;

  @Inject
  private LocaleController localeController;
  
  @Inject
  private SessionController sessionController;
  
  @Inject
  private UserSchoolDataController userSchoolDataController;

  @Inject
  private UserEntityController userEntityController;
  
  @Inject
  private UserPendingPasswordChangeDAO userPendingPasswordChangeDAO; 
  
  @Inject
  private SchoolDataBridgeSessionController schoolDataBridgeSessionController;
  
  @Inject
  private SystemSettingsController systemSettingsController;
  
  @Inject
  private Mailer mailer;
  
  @Inject 
  @BaseUrl
  private String baseUrl;

  /**
   * GET mApi().forgotpassword.reset
   * 
   * Used to request a credential reset for the account corresponding to the given email address. 
   * 
   * Query parameters:
   * email: the email address of the user requesting a password reset
   * 
   * Output:
   * 204 for a successful reset request; user receives an email with a link to change the credentials 
   */
  @Path("/reset")
  @GET
  @RESTPermitUnimplemented
  public Response requestCredentialReset(@QueryParam("email") String email) {
    UserEntity userEntity = userEntityController.findUserEntityByEmailAddress(email); 
    if (userEntity == null) {
      return Response.status(Status.NOT_FOUND).build();
    }

    schoolDataBridgeSessionController.startSystemSession();
    try {
      String confirmationHash = userSchoolDataController.requestCredentialReset(userEntity.getDefaultSchoolDataSource(), email);
      // Expires in 2 hours
      Date expires = DateUtils.addHours(new Date(), 2);

      UserPendingPasswordChange passwordChange = userPendingPasswordChangeDAO.findByUserEntity(userEntity);
      if (passwordChange != null) {
        passwordChange = userPendingPasswordChangeDAO.updateHash(passwordChange, confirmationHash);
        passwordChange = userPendingPasswordChangeDAO.updateExpires(passwordChange, expires);
      }
      else {
        passwordChange = userPendingPasswordChangeDAO.create(userEntity, confirmationHash, expires);
      }

      // TODO Email could be added to the reset link for added security (email+hash rather than just hash)
      String resetLink = baseUrl + "/forgotpassword/reset?h=" + passwordChange.getConfirmationHash();
      String mailSubject = localeController.getText(sessionController.getLocale(), "plugin.forgotpassword.mailSubject");
      String mailContent = localeController.getText(sessionController.getLocale(), "plugin.forgotpassword.mailContent", new String[] { resetLink });

      // TODO System sender address needs to be configurable
      mailer.sendMail(systemSettingsController.getSystemEmailSenderAddress(), email, mailSubject, mailContent);
    }
    finally {
      schoolDataBridgeSessionController.endSystemSession();
    }

    return Response.noContent().build();
  }

  /**
   * GET mApi().forgotpassword.credentialReset
   * 
   * For a valid credential reset hashcode, returns a credential reset entity containing the current
   * username of the user requesting credential reset. 
   * 
   * Path parameters:
   * Hashcode of the reset request
   * 
   * Output:
   * {secret: always empty
   *  username: user's current username, if any
   *  password: always empty}
   */
  @Path("/credentialReset/{HASH}")
  @GET
  @RESTPermitUnimplemented
  public Response getCredentialReset(@PathParam("HASH") String hash) {
    
    // Validate active credential change request
    
    UserPendingPasswordChange passwordChange = userPendingPasswordChangeDAO.findByConfirmationHash(hash);
    if (passwordChange == null || isExpired(passwordChange)) {
      return Response.status(Status.NOT_FOUND).build(); 
    }
    UserEntity userEntity = userEntityController.findUserEntityById(passwordChange.getUserEntity());
    if (userEntity == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    
    // Retrieve request payload
    
    schoolDataBridgeSessionController.startSystemSession();
    try {
      BridgeResponse<CredentialResetPayload> response = userSchoolDataController.getCredentialReset(userEntity.getDefaultSchoolDataSource(), hash);
      if (response.ok()) {
        return Response.status(response.getStatusCode()).entity(response.getEntity()).build();
      }
      else {
        return Response.status(response.getStatusCode()).entity(response.getMessage()).build();
      }
    }
    finally {
      schoolDataBridgeSessionController.endSystemSession();
    }
  }

  /**
   * POST mApi().forgotpassword.credentialReset
   * 
   * Changes the username and password of the account corresponding to the credential reset hashcode.
   * 
   * Payload:
   * {secret: required; hashcode of the original credential reset request
   *  username: required; account username
   *  password: required; account password}
   * 
   * Output:
   * 204 if credential reset succeeds
   * 
   * Errors:
   * 409 if chosen username is in use; response contains a localized error message 
   */
  @Path("/credentialReset")
  @POST
  @RESTPermitUnimplemented
  public Response resetCredentials(CredentialResetPayload payload) {
    
    // Validate active credential change request
    
    UserPendingPasswordChange passwordChange = userPendingPasswordChangeDAO.findByConfirmationHash(payload.getSecret());
    if (passwordChange == null || isExpired(passwordChange)) {
      return Response.status(Status.NOT_FOUND).build(); 
    }
    UserEntity userEntity = userEntityController.findUserEntityById(passwordChange.getUserEntity());
    if (userEntity == null) {
      return Response.status(Status.NOT_FOUND).build();
    }
    
    // Retrieve request payload
    
    schoolDataBridgeSessionController.startSystemSession();
    try {
      BridgeResponse<CredentialResetPayload> response = userSchoolDataController.resetCredentials(userEntity.getDefaultSchoolDataSource(), payload);
      if (response.ok()) {
        return Response.status(response.getStatusCode()).entity(response.getEntity()).build();
      }
      else {
        return Response.status(response.getStatusCode()).entity(response.getMessage()).build();
      }
    }
    finally {
      schoolDataBridgeSessionController.endSystemSession();
    }
  }
  
  private boolean isExpired(UserPendingPasswordChange passwordChange) {
    return passwordChange == null || passwordChange.getExpires() == null || new Date().after(passwordChange.getExpires());
  }

}
