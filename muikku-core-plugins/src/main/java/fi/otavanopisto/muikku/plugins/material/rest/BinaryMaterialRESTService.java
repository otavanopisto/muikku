package fi.otavanopisto.muikku.plugins.material.rest;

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
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Request;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.ResponseBuilder;
import jakarta.ws.rs.core.Response.Status;

import org.apache.commons.codec.digest.DigestUtils;
import org.apache.commons.lang3.StringUtils;

import fi.otavanopisto.muikku.files.TempFileUtils;
import fi.otavanopisto.muikku.plugin.PluginRESTService;
import fi.otavanopisto.muikku.plugins.material.BinaryMaterialController;
import fi.otavanopisto.muikku.plugins.material.model.BinaryMaterial;
import fi.otavanopisto.muikku.rest.RESTPermitUnimplemented;
import fi.otavanopisto.muikku.security.MuikkuPermissions;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.security.rest.RESTPermit;
import fi.otavanopisto.security.rest.RESTPermit.Handling;

@RequestScoped
@Path("/materials/binary")
@Stateful
@Produces("application/json")
public class BinaryMaterialRESTService extends PluginRESTService {

  private static final long serialVersionUID = 5126862097206188803L;

  @Inject
  private BinaryMaterialController binaryMaterialController;
  
  @Inject
  private SessionController sessionController;
  
  @POST
  @Path("/")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response createMaterial(BinaryRestMaterial entity) {
    
    if (!sessionController.hasEnvironmentPermission(MuikkuPermissions.MANAGE_MATERIALS)) {
      return Response.status(Status.FORBIDDEN).entity("Permission denied").build();
    }

    if (StringUtils.isBlank(entity.getContentType())) {
      return Response.status(Status.BAD_REQUEST).entity("contentType is missing").build();
    }

    if (StringUtils.isBlank(entity.getTitle())) {
      return Response.status(Status.BAD_REQUEST).entity("title is missing").build();
    }

    if (StringUtils.isBlank(entity.getFileId())) {
      return Response.status(Status.BAD_REQUEST).entity("fileId is missing").build();
    }

    byte[] content = null;
    try {
      content = TempFileUtils.getTempFileData(entity.getFileId());
    } catch (IOException e) {
      return Response.status(Status.INTERNAL_SERVER_ERROR)
          .entity(e.getMessage()).build();
    }

    if (content == null) {
      return Response.status(Status.BAD_REQUEST).entity("fileId is invalid").build();
    }

    BinaryMaterial material = binaryMaterialController.createBinaryMaterial(
        entity.getTitle(), entity.getContentType(), content, entity.getLicense());

    if (material == null) {
      return Response.status(Status.NOT_FOUND).build();
    } else {
      return Response.ok(createRestModel(material)).build();
    }
  }

  @GET
  @Path("/{id}")
  @Produces(MediaType.APPLICATION_JSON)
  @RESTPermitUnimplemented
  public Response findMaterial(@PathParam("id") Long id) {
    BinaryMaterial material = binaryMaterialController.findBinaryMaterialById(id);
    if (material == null) {
      return Response.status(Status.NOT_FOUND).build();
    } else {
      return Response.ok(createRestModel(material)).build();
    }
  }

  @GET
  @Path("/{id}/content")
  @RESTPermitUnimplemented
  public Response getMaterialContent(@PathParam("id") Long id, @Context Request request) {
    BinaryMaterial material = binaryMaterialController.findBinaryMaterialById(id);
    if (material == null) {
      return Response.status(Status.NOT_FOUND).build();
    } else {
      EntityTag tag = new EntityTag(DigestUtils.md5Hex(String.valueOf(material.getVersion())));
      ResponseBuilder builder = request.evaluatePreconditions(tag);
      if (builder != null) {
        return builder.build();
      }

      CacheControl cacheControl = new CacheControl();
      cacheControl.setMustRevalidate(true);
      
      return Response.ok(material.getContent())
          .cacheControl(cacheControl)
          .tag(tag)
          .type(material.getContentType())
          .build();
    }
  }

  @GET
  @Path("/{id}/download")
  @RESTPermitUnimplemented
  public Response downloadMaterialContent(@PathParam("id") Long id) {
    BinaryMaterial material = binaryMaterialController.findBinaryMaterialById(id);
    
    if (material == null) {
      return Response.status(Status.NOT_FOUND).build();
    } else {
      String urlName = StringUtils.stripAccents(StringUtils.lowerCase(material.getTitle())).replaceAll("[^a-z0-9\\-\\.\\_]", "");
      if (StringUtils.isBlank(urlName)) {
        urlName = String.valueOf(material.getId());
      }
      
      return Response.ok(material.getContent())
        .header("Content-Length", material.getContent().length)
        .header("Content-Disposition", String.format("attachment; filename=\"%s\"", urlName))
        .type(material.getContentType())
        .build();
    }
  }

  @DELETE
  @Path("/{id}")
  @RESTPermit (handling = Handling.INLINE, requireLoggedIn = true)
  public Response deleteMaterial(@PathParam("id") Long id) {

    if (!sessionController.hasEnvironmentPermission(MuikkuPermissions.MANAGE_MATERIALS)) {
      return Response.status(Status.FORBIDDEN).entity("Permission denied").build();
    }
    
    BinaryMaterial binaryMaterial = binaryMaterialController.findBinaryMaterialById(id);
    if (binaryMaterial != null) {
      binaryMaterialController.deleteBinaryMaterial(binaryMaterial);
      return Response.noContent().build();
    } else {
      return Response.status(Status.NOT_FOUND).build();
    }
  }
  
  private BinaryRestMaterial createRestModel(BinaryMaterial material) {
    return new BinaryRestMaterial(material.getId(), null, material.getTitle(), material.getContentType(), material.getLicense(), material.getViewRestrict());
  }
  
}
