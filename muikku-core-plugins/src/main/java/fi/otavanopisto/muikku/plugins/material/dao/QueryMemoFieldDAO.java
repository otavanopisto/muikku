package fi.otavanopisto.muikku.plugins.material.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.material.model.QueryMemoField_;
import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.material.model.Material;
import fi.otavanopisto.muikku.plugins.material.model.QueryMemoField;

public class QueryMemoFieldDAO extends CorePluginsDAO<QueryMemoField> {

  private static final long serialVersionUID = -5327160259588566934L;

  public QueryMemoField create(Material material, String name) {

    QueryMemoField queryMemoField = new QueryMemoField();

    queryMemoField.setMaterial(material);
    queryMemoField.setName(name);

    return persist(queryMemoField);
  }

  public QueryMemoField findByMaterialAndName(Material material, String name) {
    EntityManager entityManager = getEntityManager();

    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<QueryMemoField> criteria = criteriaBuilder.createQuery(QueryMemoField.class);
    Root<QueryMemoField> root = criteria.from(QueryMemoField.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.and(
        criteriaBuilder.equal(root.get(QueryMemoField_.material), material),
        criteriaBuilder.equal(root.get(QueryMemoField_.name), name)
      )
    );

    return getSingleResult(entityManager.createQuery(criteria));
  }
  
  public void delete(QueryMemoField queryField) {
    super.delete(queryField);
  }

}
