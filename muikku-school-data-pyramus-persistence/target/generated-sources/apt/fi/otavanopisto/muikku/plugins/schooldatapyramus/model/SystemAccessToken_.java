package fi.otavanopisto.muikku.plugins.schooldatapyramus.model;

import javax.annotation.Generated;
import javax.persistence.metamodel.SingularAttribute;
import javax.persistence.metamodel.StaticMetamodel;

@Generated(value = "org.hibernate.jpamodelgen.JPAMetaModelEntityProcessor")
@StaticMetamodel(SystemAccessToken.class)
public abstract class SystemAccessToken_ {

	public static volatile SingularAttribute<SystemAccessToken, Long> expires;
	public static volatile SingularAttribute<SystemAccessToken, Long> id;
	public static volatile SingularAttribute<SystemAccessToken, String> accessToken;
	public static volatile SingularAttribute<SystemAccessToken, String> refreshToken;

	public static final String EXPIRES = "expires";
	public static final String ID = "id";
	public static final String ACCESS_TOKEN = "accessToken";
	public static final String REFRESH_TOKEN = "refreshToken";

}

