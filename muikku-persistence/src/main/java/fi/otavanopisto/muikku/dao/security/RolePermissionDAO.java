package fi.otavanopisto.muikku.dao.security;

import java.util.List;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.dao.CoreDAO;
import fi.otavanopisto.muikku.model.security.Permission;
import fi.otavanopisto.muikku.model.security.RolePermission;
import fi.otavanopisto.muikku.model.security.RolePermission_;
import fi.otavanopisto.muikku.model.users.RoleEntity;

public class RolePermissionDAO extends CoreDAO<RolePermission> {

  private static final long serialVersionUID = -136392285487330299L;

  public RolePermission create(RoleEntity role, Permission permission) {
    RolePermission rolePermission = new RolePermission();

    rolePermission.setRole(role);
    rolePermission.setPermission(permission);

    return persist(rolePermission);
  }

  public RolePermission findByUserRoleAndPermission(RoleEntity role, Permission permission) {
		EntityManager entityManager = getEntityManager();

		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<RolePermission> criteria = criteriaBuilder.createQuery(RolePermission.class);
		Root<RolePermission> root = criteria.from(RolePermission.class);
		criteria.select(root);
		criteria.where(
		  criteriaBuilder.and(
		    criteriaBuilder.equal(root.get(RolePermission_.role), role),
				criteriaBuilder.equal(root.get(RolePermission_.permission), permission)
		  )
		);

		return getSingleResult(entityManager.createQuery(criteria));
	}

  public List<RolePermission> listByPermission(Permission permission) {
    EntityManager entityManager = getEntityManager();

    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<RolePermission> criteria = criteriaBuilder.createQuery(RolePermission.class);
    Root<RolePermission> root = criteria.from(RolePermission.class);
    criteria.select(root);
    criteria.where(
        criteriaBuilder.equal(root.get(RolePermission_.permission), permission)
    );

    return entityManager.createQuery(criteria).getResultList();
  }

  @Override
  public void delete(RolePermission rolePermission) {
    super.delete(rolePermission);
  }

}
