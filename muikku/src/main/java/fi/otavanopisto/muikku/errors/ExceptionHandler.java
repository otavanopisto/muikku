package fi.otavanopisto.muikku.errors;

import java.io.FileNotFoundException;
import java.util.Iterator;

import jakarta.ejb.EJBException;
import jakarta.el.ELException;
import jakarta.enterprise.inject.CreationException;
import jakarta.faces.FacesException;
import jakarta.faces.application.NavigationHandler;
import jakarta.faces.context.ExceptionHandlerWrapper;
import jakarta.faces.context.ExternalContext;
import jakarta.faces.context.FacesContext;
import jakarta.faces.event.ExceptionQueuedEvent;
import jakarta.faces.event.ExceptionQueuedEventContext;
import jakarta.servlet.http.HttpServletResponse;

import org.ocpsoft.rewrite.exception.RewriteException;

import fi.otavanopisto.security.AuthorizationException;

public class ExceptionHandler extends ExceptionHandlerWrapper {
  
  private final jakarta.faces.context.ExceptionHandler wrapped;

  public ExceptionHandler(final jakarta.faces.context.ExceptionHandler wrapped) {
    this.wrapped = wrapped;
  }

  @Override
  public jakarta.faces.context.ExceptionHandler getWrapped() {
    return this.wrapped;
  }

  @Override
  public void handle() throws FacesException {
    for (final Iterator<ExceptionQueuedEvent> queuedEventIterator = getUnhandledExceptionQueuedEvents().iterator(); queuedEventIterator.hasNext();) {
      ExceptionQueuedEvent queuedEvent = queuedEventIterator.next();
      ExceptionQueuedEventContext queuedEventContext = queuedEvent.getContext();

      Throwable exception = queuedEventContext.getException();
      while ((exception instanceof FacesException || exception instanceof EJBException || exception instanceof ELException
          || exception instanceof RewriteException || exception instanceof CreationException || exception instanceof IllegalStateException)
          && exception.getCause() != null) {
        exception = exception.getCause();
      }

      FacesContext facesContext = FacesContext.getCurrentInstance();
      ExternalContext externalContext = facesContext.getExternalContext();

      try {
       if (exception instanceof AuthorizationException) {
          externalContext.setResponseStatus(HttpServletResponse.SC_FORBIDDEN);
          renderView("/error/access-denied.jsf");
        } else if (exception instanceof FileNotFoundException) {
          externalContext.setResponseStatus(HttpServletResponse.SC_NOT_FOUND);
          renderView("/error/not-found.jsf");
        } else {
          throw new FacesException(exception);
        }
      } finally {
        queuedEventIterator.remove();
      }
    }

    getWrapped().handle();
  }

  private void renderView(String viewId) {
    FacesContext facesContext = FacesContext.getCurrentInstance();
    NavigationHandler navigationHandler = facesContext.getApplication().getNavigationHandler(); 
    navigationHandler.handleNavigation(facesContext, null, viewId);  
    facesContext.renderResponse(); 
  }
}