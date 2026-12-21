package fi.otavanopisto.muikku.schooldata;

import java.io.Serializable;

import jakarta.interceptor.AroundInvoke;
import jakarta.interceptor.Interceptor;
import jakarta.interceptor.InvocationContext;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

@Interceptor
@RestCatchSchoolDataExceptions
public class RestCatchSchoolDataExceptionsInterceptor implements Serializable {
  
  private static final long serialVersionUID = 7030618913912374869L;
  
  @AroundInvoke
  public Object aroundInvoke(InvocationContext invocationContext) throws Exception {
    try {
      return invocationContext.proceed();
    } catch (SchoolDataBridgeForbiddenException ex) {
      return Response.status(Status.FORBIDDEN).build();
    } catch (SchoolDataBridgeException ex) {
      return Response.status(Status.INTERNAL_SERVER_ERROR).entity(ex.getMessage()).build();
    } 
  }
}
