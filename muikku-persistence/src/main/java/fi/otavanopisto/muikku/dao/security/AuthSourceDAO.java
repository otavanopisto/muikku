package fi.otavanopisto.muikku.dao.security;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.model.security.AuthSource_;
import fi.otavanopisto.muikku.dao.CoreDAO;
import fi.otavanopisto.muikku.model.security.AuthSource;

public class AuthSourceDAO extends CoreDAO<AuthSource> {

  private static final long serialVersionUID = 954369239264816433L;

  public AuthSource create(String name, String strategy) {
	  AuthSource authSource = new AuthSource();
	  authSource.setName(name);
	  authSource.setStrategy(strategy);

	  return persist(authSource);
	}
	
	public AuthSource findByStrategy(String strategy) {
    EntityManager entityManager = getEntityManager(); 
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<AuthSource> criteria = criteriaBuilder.createQuery(AuthSource.class);
    Root<AuthSource> root = criteria.from(AuthSource.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.equal(root.get(AuthSource_.strategy), strategy)
    );
    
    return getSingleResult(entityManager.createQuery(criteria));
  }
  
}
