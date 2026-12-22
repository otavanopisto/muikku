package fi.otavanopisto.muikku.errors;

import jakarta.faces.context.ExceptionHandler;

public class ExceptionHandlerFactory extends jakarta.faces.context.ExceptionHandlerFactory {
	private final jakarta.faces.context.ExceptionHandlerFactory parent;

	public ExceptionHandlerFactory(final jakarta.faces.context.ExceptionHandlerFactory parent) {
		this.parent = parent;
	}

	@Override
	public ExceptionHandler getExceptionHandler() {
		return new fi.otavanopisto.muikku.errors.ExceptionHandler(this.parent.getExceptionHandler());
	}

}
