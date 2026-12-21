package fi.otavanopisto.muikku.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

public abstract class CoreDAO<T> extends AbstractDAO<T> {

	private static final long serialVersionUID = -4143857142842905598L;

	protected EntityManager getEntityManager() {
    return entityManager;
  }

  @PersistenceContext (unitName = "muikku")
  private EntityManager entityManager;
}