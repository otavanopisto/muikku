package fi.otavanopisto.muikku.plugins.communicator;

import java.io.IOException;
import java.io.InputStream;
import java.io.PrintWriter;

import jakarta.enterprise.inject.Instance;
import jakarta.inject.Inject;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletOutputStream;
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
import fi.otavanopisto.muikku.plugins.communicator.model.CommunicatorMessageAttachment;
import fi.otavanopisto.muikku.servlet.BaseUrl;
import fi.otavanopisto.muikku.session.SessionController;

@MultipartConfig
@WebServlet("/communicatorAttachmentUploadServlet")
@Transactional
public class CommunicatorAttachmentUploadServlet extends HttpServlet {

  private static final long serialVersionUID = 5873268027916522922L;

  /**
   * Note: This is Instance as otherwise it's injected too early on container start and is always null.
   */
  @Inject
  @BaseUrl
  private Instance<String> baseUrlInstance;
  
  @Inject
  private SessionController sessionController;
  
  @Inject
  private SystemSettingsController systemSettingsController;
  
  @Inject
  private CommunicatorAttachmentController communicatorAttachmentController;
  
  @Override
  protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
    
    if(!sessionController.isLoggedIn()){
      sendResponse(resp, "Unauthorized", HttpServletResponse.SC_UNAUTHORIZED);
      return;
    }
    
    Part file = req.getPart("upload");
    
    if (file == null) {
      sendResponse(resp, "Missing file", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }
    
    if (!file.getContentType().startsWith("image")) {
      sendResponse(resp, "Content type is not supported", HttpServletResponse.SC_BAD_REQUEST);
      return;
    }

    long fileSizeLimit = systemSettingsController.getUploadFileSizeLimit();
    
    if (file.getSize() > fileSizeLimit) {
      sendResponse(resp, "File too large", HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
      return;
    }
    
    byte[] content = null;
    InputStream input = file.getInputStream();
    try {
      content = IOUtils.toByteArray(input);
    }
    finally {
      IOUtils.closeQuietly(input);
    }
    CommunicatorMessageAttachment communicatorMessageAttachment = communicatorAttachmentController.create(
        file.getContentType(),
        content);
    
    if (communicatorMessageAttachment == null) {
      sendResponse(resp, "Could not save attachment", HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
      return;
    }

    String baseUrl = baseUrlInstance.get();
    String uploadedUrl = String.format("%s/rest/communicator/attachment/%s", baseUrl, communicatorMessageAttachment.getName());
    
    UploadMeta uploadMeta = new UploadMeta(file.getName(), 1, uploadedUrl);

    resp.setContentType("application/json");
    ServletOutputStream servletOutputStream = resp.getOutputStream();
    try {
      (new ObjectMapper()).writeValue(servletOutputStream, uploadMeta);
    } finally {
      servletOutputStream.flush();
    }
  }
  
  private void sendResponse(HttpServletResponse resp, String message, int status) throws IOException {
    resp.setStatus(status);
    PrintWriter writer = resp.getWriter();
    writer.write(message);
    writer.flush();
  }
  
  public class UploadMeta {
    
    public UploadMeta(String fileName, long uploaded, String url) {
      super();
      this.fileName = fileName;
      this.uploaded = uploaded;
      this.url = url;
    }
    
    public String getFileName() {
      return fileName;
    }
    
    public long getUploaded() {
      return uploaded;
    }
    
    public String getUrl() {
      return url;
    }
    
    private String fileName;
    private long uploaded;
    private String url;
  } 
}
