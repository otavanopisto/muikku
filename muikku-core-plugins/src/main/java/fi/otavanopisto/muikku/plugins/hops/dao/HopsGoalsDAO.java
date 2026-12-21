package fi.otavanopisto.muikku.plugins.hops.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.hops.model.HopsGoals;
import fi.otavanopisto.muikku.plugins.hops.model.HopsGoals_;

public class HopsGoalsDAO extends CorePluginsDAO<HopsGoals> {

  private static final long serialVersionUID = 5461337114574820695L;

  public HopsGoals create(Long userEntityId, String category, String goals) {
    HopsGoals hopsGoals = new HopsGoals();
    hopsGoals.setUserEntityId(userEntityId);
    hopsGoals.setCategory(category);
    hopsGoals.setGoals(goals);
    return persist(hopsGoals);
  }

  public HopsGoals updateGoalsData(HopsGoals hopsGoals, String goals) {
    hopsGoals.setGoals(goals);
    return persist(hopsGoals);
  }

  public HopsGoals findByUserEntityIdAndCategory(Long userEntityId, String category) {
    EntityManager entityManager = getEntityManager();
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<HopsGoals> criteria = criteriaBuilder.createQuery(HopsGoals.class);
    Root<HopsGoals> root = criteria.from(HopsGoals.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.and(
        criteriaBuilder.equal(root.get(HopsGoals_.userEntityId), userEntityId),
        criteriaBuilder.equal(root.get(HopsGoals_.category), category)
      )
    );

    return getSingleResult(entityManager.createQuery(criteria));
  }

}
