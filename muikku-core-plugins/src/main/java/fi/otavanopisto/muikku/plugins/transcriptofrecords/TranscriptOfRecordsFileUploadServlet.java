package fi.otavanopisto.muikku.plugins.transcriptofrecords;

import java.io.IOException;
import java.io.InputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;

import jakarta.inject.Inject;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;
import jakarta.transaction.Transactional;

import org.apache.commons.io.IOUtils;

import com.fasterxml.jackson.databind.ObjectMapper;

import fi.otavanopisto.muikku.controller.SystemSettingsController;
import fi.otavanopisto.muikku.model.users.UserEntity;
import fi.otavanopisto.muikku.plugins.transcriptofrecords.model.TranscriptOfRecordsFile;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;
import fi.otavanopisto.muikku.session.SessionController;
import fi.otavanopisto.muikku.users.UserEntityController;

@MultipartConfig
@WebServlet("/transcriptofrecordsfileupload/*")
@Transactional
public class TranscriptOfRecordsFileUploadServlet extends HttpServlet {

  private static final long serialVersionUID = 4661251499908326136L;

  @Inject
  private SystemSettingsController systemSettingsController;
  
  @Inject
  private SessionController sessionController;
  
  @Inject
  private UserEntityController userEntityController;
  
  @Inject
  private TranscriptOfRecordsFileController transcriptOfRecordsFileController;
  
  public static class NoUploadBasePathSetException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public NoUploadBasePathSetException() {
      super("No upload base path set");
    }
  }

  @Override
  protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
    if (!sessionController.isLoggedIn()) {
      sendResponse(resp, "Must be logged in", HttpServletResponse.SC_FORBIDDEN);
      return;
    }
    
    if (!sessionController.hasEnvironmentPermission(TranscriptofRecordsPermissions.TRANSCRIPT_OF_RECORDS_FILE_UPLOAD)) {
      sendResponse(resp, "Insufficient permissions", HttpServletResponse.SC_FORBIDDEN);
      return;
    }

    Part userIdentifierPart = req.getPart("userIdentifier");
    if (userIdentifierPart == null) {
      sendResponse(resp, "Missing userIdentifier", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    String userIdentifier = "";
    InputStream input = userIdentifierPart.getInputStream();
    try {
      userIdentifier = IOUtils.toString(input, StandardCharsets.UTF_8);
    }
    finally {
      IOUtils.closeQuietly(input);
    }

    SchoolDataIdentifier schoolDataIdentifier = SchoolDataIdentifier.fromId(userIdentifier);
    if (schoolDataIdentifier == null) {
      sendResponse(resp, "Invalid userIdentifier", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    UserEntity userEntity = userEntityController.findUserEntityByUserIdentifier(schoolDataIdentifier);
    if (userEntity == null) {
      sendResponse(resp, "User entity not found", HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
      return;
    }
    
    Part titlePart = req.getPart("title");
    if (titlePart == null) {
      sendResponse(resp, "Missing title", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    String title = "";
    input = titlePart.getInputStream();
    try {
      title = IOUtils.toString(input, StandardCharsets.UTF_8);
    }
    finally {
      IOUtils.closeQuietly(input);
    }

    Part descriptionPart = req.getPart("description");
    if (descriptionPart == null) {
      sendResponse(resp, "Missing description", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    String description = "";
    input = descriptionPart.getInputStream();
    try {
      description = IOUtils.toString(input, StandardCharsets.UTF_8);
    }
    finally {
      IOUtils.closeQuietly(input);
    }
    
    Part uploadPart = req.getPart("upload");
    if (uploadPart == null) {
      sendResponse(resp, "Missing file", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    String contentType = uploadPart.getContentType();

    long fileSizeLimit = systemSettingsController.getUploadFileSizeLimit();
    if (uploadPart.getSize() > fileSizeLimit) {
      sendResponse(resp, "File too large", HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
      return;
    }
    
    input = uploadPart.getInputStream();
    try {
      TranscriptOfRecordsFile file = transcriptOfRecordsFileController.attachFile(
          userEntity,
          input,
          contentType,
          title,
          description);
      String result = (new ObjectMapper()).writeValueAsString(file);
      sendResponse(resp, result, HttpServletResponse.SC_OK);
    }
    finally {
      IOUtils.closeQuietly(input);
    }
  }

  private void sendResponse(HttpServletResponse resp, String message, int status) throws IOException {
    resp.setStatus(status);
    PrintWriter writer = resp.getWriter();
    writer.write(message);
    writer.flush();
  }
}
