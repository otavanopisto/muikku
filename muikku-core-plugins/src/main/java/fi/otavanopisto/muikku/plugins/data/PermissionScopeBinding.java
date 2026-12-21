package fi.otavanopisto.muikku.plugins.data;

import jakarta.enterprise.util.AnnotationLiteral;

public abstract class PermissionScopeBinding extends AnnotationLiteral<DiscoveredPermissionScope> implements DiscoveredPermissionScope {

  private static final long serialVersionUID = -3953693376553803471L;

}
